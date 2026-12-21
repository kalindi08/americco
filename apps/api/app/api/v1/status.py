from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query, Request
from pydantic import BaseModel, ConfigDict

from app.core.http import Error
from app.core.limits import check_read_limit
from app.core.runtime import Runtime, runtime
from app.integrations.fastmytrip import Capabilities

router = APIRouter(prefix="/api/v1")


class StatusQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    version: Literal["1"] = "1"


class Status(BaseModel):
    version: Literal["1"]
    partner: Capabilities


@router.get("/status", responses={code: {"model": Error} for code in (413, 422, 429, 500, 503)})
async def status(
    request: Request,
    query: Annotated[StatusQuery, Query()],
    resources: Annotated[Runtime, Depends(runtime)],
) -> Status:
    await check_read_limit(request, resources)
    return Status(version=query.version, partner=resources.partner.capabilities())
