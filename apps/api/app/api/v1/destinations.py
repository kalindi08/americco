from typing import Annotated, Any

from fastapi import APIRouter, Query, Request

from app.api.v1.catalog import NoQuery, Resources, SlugPath, found, read
from app.core.http import Error
from app.destinations import queries
from app.destinations.contracts import (
    AttractionDetail,
    Card,
    CardPage,
    CategoryCount,
    CityDetail,
    ContinentGroup,
    CountryDetail,
    CountryQuery,
    FeaturedQuery,
    Office,
    PageQuery,
    RegionDetail,
    SearchQuery,
)

router = APIRouter(
    prefix="/api/v1",
    tags=["Destinations"],
    responses={code: {"model": Error} for code in (422, 429, 500, 503)},
)
Missing: dict[int | str, dict[str, Any]] = {404: {"model": Error}}
Empty = Annotated[NoQuery, Query()]


@router.get("/destinations/regions")
async def region_list(request: Request, query: Empty, resources: Resources) -> list[ContinentGroup]:
    return await read(request, resources, queries.continents)


@router.get("/destinations/regions/{slug}", responses=Missing)
async def region_detail(
    request: Request, slug: SlugPath, query: Empty, resources: Resources
) -> RegionDetail:
    return found(await read(request, resources, lambda conn, p: queries.region(conn, slug, p)))


@router.get("/destinations/categories")
async def category_list(
    request: Request, query: Empty, resources: Resources
) -> list[CategoryCount]:
    return await read(request, resources, queries.categories)


@router.get("/destinations/countries")
async def country_list(
    request: Request, query: Annotated[CountryQuery, Query()], resources: Resources
) -> CardPage:
    return await read(request, resources, lambda conn, p: queries.countries(conn, query, p))


@router.get("/destinations/countries/{country}", responses=Missing)
async def country_detail(
    request: Request, country: SlugPath, query: Empty, resources: Resources
) -> CountryDetail:
    return found(await read(request, resources, lambda conn, p: queries.country(conn, country, p)))


@router.get("/destinations/countries/{country}/cities", responses=Missing)
async def city_list(
    request: Request,
    country: SlugPath,
    query: Annotated[PageQuery, Query()],
    resources: Resources,
) -> CardPage:
    return found(
        await read(request, resources, lambda conn, p: queries.cities(conn, country, query, p))
    )


@router.get("/destinations/countries/{country}/cities/{city}", responses=Missing)
async def city_detail(
    request: Request, country: SlugPath, city: SlugPath, query: Empty, resources: Resources
) -> CityDetail:
    return found(
        await read(request, resources, lambda conn, p: queries.city(conn, country, city, p))
    )


@router.get(
    "/destinations/countries/{country}/cities/{city}/attractions/{attraction}",
    responses=Missing,
)
async def attraction_detail(
    request: Request,
    country: SlugPath,
    city: SlugPath,
    attraction: SlugPath,
    query: Empty,
    resources: Resources,
) -> AttractionDetail:
    return found(
        await read(
            request,
            resources,
            lambda conn, p: queries.attraction(conn, country, city, attraction, p),
        )
    )


@router.get("/destinations/search")
async def destination_search(
    request: Request, query: Annotated[SearchQuery, Query()], resources: Resources
) -> CardPage:
    return await read(request, resources, lambda conn, p: queries.search(conn, query, p))


@router.get("/destinations/featured")
async def destination_featured(
    request: Request, query: Annotated[FeaturedQuery, Query()], resources: Resources
) -> list[Card]:
    return await read(request, resources, lambda conn, p: queries.featured(conn, query, p))


@router.get("/offices", tags=["Offices"])
async def office_list(request: Request, query: Empty, resources: Resources) -> list[Office]:
    return await read(request, resources, queries.offices)
