import asyncio
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, Request
from pydantic import BaseModel, ConfigDict
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncConnection
from starlette.exceptions import HTTPException

from app.catalog import queries
from app.catalog.contracts import PackageDetail, PackagePage, PackageQuery
from app.core.http import Error
from app.core.limits import check_read_limit
from app.core.runtime import Runtime, runtime
from app.db.base import SLUG

router = APIRouter(
    prefix="/api/v1",
    tags=["Catalogue"],
    responses={code: {"model": Error} for code in (422, 429, 500, 503)},
)
Resources = Annotated[Runtime, Depends(runtime)]
SlugPath = Annotated[str, Path(pattern=SLUG, max_length=64)]


class NoQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")


@asynccontextmanager
async def connection(resources: Runtime) -> AsyncIterator[AsyncConnection]:
    async with resources.engine.connect() as conn:
        yield conn


async def read[T](
    request: Request, resources: Runtime, work: Callable[[AsyncConnection, bool], Awaitable[T]]
) -> T:
    await check_read_limit(request, resources, "catalog")
    # Samples and content in review are development-only and never served anywhere else.
    samples = resources.settings.app_env == "development"
    try:
        async with asyncio.timeout(3):
            async with connection(resources) as conn:
                return await work(conn, samples)
    except (SQLAlchemyError, OSError) as exc:
        raise HTTPException(503) from exc


def found[T](value: T | None) -> T:
    if value is None:
        raise HTTPException(404)
    return value


@router.get("/packages")
async def package_list(
    request: Request, query: Annotated[PackageQuery, Query()], resources: Resources
) -> PackagePage:
    return await read(request, resources, lambda conn, s: queries.packages(conn, query, s))


@router.get("/packages/{slug}", responses={404: {"model": Error}})
async def package_detail(
    request: Request, slug: SlugPath, query: Annotated[NoQuery, Query()], resources: Resources
) -> PackageDetail:
    return found(await read(request, resources, lambda conn, s: queries.package(conn, slug, s)))
