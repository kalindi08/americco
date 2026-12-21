import json
import logging
import time
from uuid import uuid4

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException
from starlette.middleware.base import RequestResponseEndpoint

log = logging.getLogger("americco.http")
log.setLevel(logging.INFO)
if not log.handlers:
    log.addHandler(logging.StreamHandler())
log.propagate = False


class Error(BaseModel):
    code: str
    message: str
    request_id: str


ERRORS = {
    400: ("bad_request", "Invalid request."),
    404: ("not_found", "Resource unavailable."),
    405: ("method_not_allowed", "Method unavailable."),
    413: ("payload_too_large", "Request body not accepted."),
    422: ("invalid_input", "Check request parameters."),
    429: ("rate_limited", "Please try again later."),
    500: ("internal_error", "Unable to process request."),
    503: ("unavailable", "Service temporarily unavailable."),
}


def failure(request: Request, status: int, retry: str | None = None) -> JSONResponse:
    code, message = ERRORS.get(status, ERRORS[400])
    error = Error(code=code, message=message, request_id=request.state.request_id)
    return JSONResponse(
        error.model_dump(), status_code=status, headers={"Retry-After": retry} if retry else None
    )


async def http_error(request: Request, exc: Exception) -> JSONResponse:
    if not isinstance(exc, HTTPException):
        return failure(request, 500)
    headers = exc.headers or {}
    response = failure(request, exc.status_code, headers.get("Retry-After"))
    if allow := headers.get("Allow"):
        response.headers["Allow"] = allow
    return response


async def invalid_input(request: Request, exc: Exception) -> JSONResponse:
    return failure(request, 422)


async def observe(request: Request, call_next: RequestResponseEndpoint) -> Response:
    request.state.request_id = uuid4().hex
    start = time.monotonic()
    try:
        # The initial API only accepts bodyless requests.
        if (
            request.headers.get("content-length", "0") != "0"
            or "transfer-encoding" in request.headers
        ):
            response: Response = failure(request, 413)
        else:
            response = await call_next(request)
    except Exception:
        response = failure(request, 500)
    response.headers["X-Request-ID"] = request.state.request_id
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
    response.headers["Referrer-Policy"] = "no-referrer"
    log.info(
        json.dumps(
            {
                "request_id": request.state.request_id,
                "route": getattr(request.scope.get("route"), "path", "unmatched"),
                "status": response.status_code,
                "duration_ms": round((time.monotonic() - start) * 1000),
            }
        )
    )
    return response
