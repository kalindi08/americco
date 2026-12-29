from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from pydantic import BaseModel, ConfigDict
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException

from app.core.http import Error
from app.core.limits import check_read_limit
from app.core.runtime import Runtime, runtime
from app.newsletter.contracts import (
    NewsletterReceipt,
    NewsletterSubscribe,
    NewsletterUnsubscribe,
)
from app.newsletter.service import is_automated, subscribe, unsubscribe

router = APIRouter(
    prefix="/api/v1",
    tags=["Newsletter"],
    responses={code: {"model": Error} for code in (404, 408, 413, 415, 422, 429, 500, 503)},
)


class NoQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")


@router.post("/newsletter", status_code=202, response_model_exclude_none=True)
async def create_subscription(
    request: Request,
    payload: NewsletterSubscribe,
    query: Annotated[NoQuery, Query()],
    resources: Annotated[Runtime, Depends(runtime)],
) -> NewsletterReceipt:
    """Store a consented newsletter email. Sends nothing: no mail provider is configured."""
    if resources.settings.app_env == "production" or resources.settings.enquiries != "enabled":
        raise HTTPException(404)
    await check_read_limit(request, resources, "newsletter")
    if is_automated(payload):
        return NewsletterReceipt(status="subscribed")
    try:
        status, token = await subscribe(
            resources.intake,
            resources.cipher,
            resources.settings.enquiry_key_bytes,
            payload,
            datetime.now(UTC),
        )
    except (SQLAlchemyError, OSError, TimeoutError) as exc:
        raise HTTPException(503) from exc
    return NewsletterReceipt(status=status, unsubscribe_token=token)


@router.post("/newsletter/unsubscribe", status_code=202)
async def drop_subscription(
    request: Request,
    payload: NewsletterUnsubscribe,
    query: Annotated[NoQuery, Query()],
    resources: Annotated[Runtime, Depends(runtime)],
) -> NewsletterReceipt:
    if resources.settings.enquiries != "enabled":
        raise HTTPException(404)
    await check_read_limit(request, resources, "newsletter")
    try:
        found = await unsubscribe(resources.intake, payload, datetime.now(UTC))
    except (SQLAlchemyError, OSError, TimeoutError) as exc:
        raise HTTPException(503) from exc
    if not found:
        raise HTTPException(404)
    return NewsletterReceipt(status="unsubscribed")
