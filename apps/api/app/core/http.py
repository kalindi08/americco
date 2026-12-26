import asyncio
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
    401: ("unauthenticated", "Sign in to continue."),
    403: ("unsupported_capability", "This option is unavailable."),
    404: ("not_found", "Resource unavailable."),
    405: ("method_not_allowed", "Method unavailable."),
    408: ("request_timeout", "The request timed out."),
    413: ("payload_too_large", "Request body not accepted."),
    415: ("unsupported_media_type", "Expected a JSON request."),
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


# The only routes that accept a body, with their largest accepted size in bytes.
BODIES = {
    "/api/v1/flights/preview": (2048, {"POST"}),
    "/api/v1/enquiries": (4096, {"POST"}),
    "/api/v1/newsletter": (1024, {"POST"}),
    "/api/v1/newsletter/unsubscribe": (512, {"POST"}),
    "/api/v1/auth/login": (1024, {"POST"}),
    "/api/v1/auth/mfa": (256, {"POST"}),
    "/api/v1/auth/mfa/enroll": (256, {"POST"}),
    "/api/v1/auth/logout": (256, {"POST"}),
}
PREFIX_BODIES = {
    "/api/v1/admin/packages/": (16384, {"PATCH", "POST"}),
    "/api/v1/admin/destinations/": (8192, {"PATCH", "POST"}),
    "/api/v1/admin/enquiries/": (1024, {"PATCH", "POST"}),
    "/api/v1/admin/newsletter/": (256, {"POST"}),
}


async def _body_error(request: Request) -> int | None:
    headers = request.headers
    lengths = headers.getlist("content-length")
    if "transfer-encoding" in headers or len(lengths) > 1:
        return 413
    path = request.scope["path"]
    spec = BODIES.get(path)
    if spec is None:
        spec = next(
            (value for prefix, value in PREFIX_BODIES.items() if path.startswith(prefix)), None
        )
    allowed = spec[1] if spec else set()
    limit = spec[0] if spec and request.method in allowed else None
    if limit is None:
        if request.method == "POST" and request.scope["path"] == "/api/v1/auth/logout":
            return None if lengths in ([], ["0"]) else 413
        return None if lengths in ([], ["0"]) else 413

    # Only a small, fixed-length JSON message. Uvicorn enforces the declared framing.
    size = headers.get("content-length", "")
    digits = 5 if limit > 9999 else 4
    if not (
        1 <= len(size) <= digits and size.isascii() and size.isdigit() and 0 < int(size) <= limit
    ):
        return 413
    media = headers.get("content-type", "").lower().replace(" ", "")
    if (
        len(headers.getlist("content-type")) != 1
        or media not in {"application/json", "application/json;charset=utf-8"}
        or "content-encoding" in headers
    ):
        return 415
    try:
        async with asyncio.timeout(3):
            # Starlette replays the cached body to FastAPI's typed JSON parser.
            if len(await request.body()) != int(size):
                return 413
    except TimeoutError:
        return 408
    return None


async def observe(request: Request, call_next: RequestResponseEndpoint) -> Response:
    request.state.request_id = uuid4().hex
    start = time.monotonic()
    try:
        if status := await _body_error(request):
            response: Response = failure(request, status)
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
