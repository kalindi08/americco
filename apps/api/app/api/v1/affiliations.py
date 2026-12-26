import asyncio
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from pydantic import BaseModel, ConfigDict
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException

from app.affiliations.contracts import PublicAffiliationPage
from app.affiliations.service import list_public
from app.core.http import Error
from app.core.limits import check_read_limit
from app.core.runtime import Runtime, runtime

router = APIRouter(
    prefix="/api/v1",
    tags=["Affiliations"],
    responses={code: {"model": Error} for code in (422, 429, 500, 503)},
)
Resources = Annotated[Runtime, Depends(runtime)]


class NoQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")


@router.get("/affiliations")
async def affiliation_list(
    request: Request,
    query: Annotated[NoQuery, Query()],
    resources: Resources,
) -> PublicAffiliationPage:
    """Return only approved, active Americco affiliation marks."""
    await check_read_limit(request, resources, "catalog")
    try:
        async with asyncio.timeout(3):
            async with resources.engine.connect() as conn:
                return await list_public(conn)
    except (SQLAlchemyError, OSError) as exc:
        raise HTTPException(503) from exc
