from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from pydantic import BaseModel, ConfigDict
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException

from app.core.http import Error
from app.core.limits import check_read_limit
from app.core.runtime import Runtime, runtime
from app.enquiries.contracts import EnquiryReceipt, EnquiryRequest
from app.enquiries.service import is_automated, store

router = APIRouter(
    prefix="/api/v1",
    tags=["Enquiries"],
    responses={code: {"model": Error} for code in (404, 408, 413, 415, 422, 429, 500, 503)},
)


class NoQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")


@router.post("/enquiries", status_code=202, response_model_exclude_none=True)
async def create_enquiry(
    request: Request,
    enquiry: EnquiryRequest,
    query: Annotated[NoQuery, Query()],
    resources: Annotated[Runtime, Depends(runtime)],
) -> EnquiryReceipt:
    """Store a planner enquiry with sealed contact details. Sends nothing and books nothing."""
    if resources.settings.enquiries != "enabled":
        raise HTTPException(404)
    await check_read_limit(request, resources, "enquiry")
    # Automated submissions get the same answer so the checks are not revealed.
    if is_automated(enquiry):
        return EnquiryReceipt()
    try:
        reference = await store(resources.intake, resources.cipher, enquiry, datetime.now(UTC))
    except (SQLAlchemyError, OSError, TimeoutError) as exc:
        raise HTTPException(503) from exc
    return EnquiryReceipt(reference=str(reference))
