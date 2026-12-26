from typing import Annotated, Literal

from fastapi import Depends, FastAPI
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel
from starlette.exceptions import HTTPException

from app.api.v1 import (
    admin,
    affiliations,
    auth,
    catalog,
    destinations,
    enquiries,
    flights,
    newsletter,
    status,
)
from app.core.http import Error, http_error, invalid_input, observe
from app.core.runtime import Runtime, lifespan, runtime

app = FastAPI(
    title="Americco Holidays",
    version="0.1.0",
    lifespan=lifespan,
    redirect_slashes=False,
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.middleware("http")(observe)
app.add_exception_handler(HTTPException, http_error)
app.add_exception_handler(RequestValidationError, invalid_input)
app.include_router(status.router)
app.include_router(flights.router)
app.include_router(catalog.router)
app.include_router(destinations.router)
app.include_router(enquiries.router)
app.include_router(newsletter.router)
app.include_router(affiliations.router)
app.include_router(auth.router)
app.include_router(admin.router)


class Health(BaseModel):
    status: Literal["ok"] = "ok"


@app.get("/health/live")
async def live() -> Health:
    return Health()


@app.get("/health/ready", responses={503: {"model": Error}})
async def ready(resources: Annotated[Runtime, Depends(runtime)]) -> Health:
    try:
        await resources.check()
    except Exception as exc:
        raise HTTPException(503) from exc
    return Health()
