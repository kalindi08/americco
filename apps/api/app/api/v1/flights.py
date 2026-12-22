from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from pydantic import BaseModel, ConfigDict
from starlette.exceptions import HTTPException

from app.core.http import Error
from app.core.limits import check_read_limit
from app.core.runtime import Runtime, runtime
from app.flights.airports import AirportPage, AirportQuery, lookup
from app.flights.contracts import FlightCapabilities, FlightPreview, FlightSearch
from app.flights.provider import provider_for
from app.flights.service import ProviderUnavailable, UnsupportedSearch, preview

router = APIRouter(
    prefix="/api/v1",
    tags=["Flight discovery"],
    responses={code: {"model": Error} for code in (413, 422, 429, 500, 503)},
)
Resources = Annotated[Runtime, Depends(runtime)]


class NoQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")


@router.get("/flights/capabilities")
async def flight_capabilities(
    request: Request, query: Annotated[NoQuery, Query()], resources: Resources
) -> FlightCapabilities:
    await check_read_limit(request, resources, "flight_capabilities")
    provider = provider_for(resources.settings)
    return provider.capabilities() if provider else FlightCapabilities(source="disabled")


@router.get("/airports/search", responses={403: {"model": Error}})
async def airports(
    request: Request, query: Annotated[AirportQuery, Query()], resources: Resources
) -> AirportPage:
    await check_read_limit(request, resources, "airports")
    if provider_for(resources.settings) is None:
        raise HTTPException(403)
    return lookup(query)


@router.post(
    "/flights/preview",
    responses={code: {"model": Error} for code in (400, 403, 408, 415)},
)
async def flight_preview(
    request: Request, search: FlightSearch, query: Annotated[NoQuery, Query()], resources: Resources
) -> FlightPreview:
    """Stateless development example only. Does not create a search session or a booking."""
    await check_read_limit(request, resources, "flight_preview")
    provider = provider_for(resources.settings)
    if provider is None:
        raise HTTPException(403)
    try:
        return await preview(provider, search)
    except UnsupportedSearch as exc:
        raise HTTPException(403) from exc
    except ProviderUnavailable as exc:
        raise HTTPException(503) from exc
