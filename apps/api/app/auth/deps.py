"""Deny-by-default staff authorization for /api/v1/admin and session routes."""

from collections.abc import Callable
from typing import Annotated

from fastapi import Cookie, Depends, Header, Request
from starlette.exceptions import HTTPException

from app.auth.contracts import Role
from app.auth.service import Actor, load_session
from app.core.runtime import Runtime, runtime

SESSION = "ah_staff"
PENDING = "ah_staff_pending"
CSRF = "ah_csrf"
Resources = Annotated[Runtime, Depends(runtime)]


def cookie_args(secure: bool) -> dict[str, object]:
    return {
        "httponly": True,
        "secure": secure,
        "samesite": "strict",
        "path": "/",
    }


async def pending_actor(
    resources: Resources,
    token: Annotated[str | None, Cookie(alias=PENDING)] = None,
    csrf_cookie: Annotated[str | None, Cookie(alias=CSRF)] = None,
    csrf_header: Annotated[str | None, Header(alias="X-CSRF-Token")] = None,
) -> Actor:
    if not token or not csrf_cookie or csrf_header != csrf_cookie:
        raise HTTPException(401)
    actor = await load_session(resources.staff, token, kind="pending", csrf=csrf_header)
    if actor is None:
        raise HTTPException(401)
    return actor


async def current_actor(
    resources: Resources,
    token: Annotated[str | None, Cookie(alias=SESSION)] = None,
    csrf_cookie: Annotated[str | None, Cookie(alias=CSRF)] = None,
    csrf_header: Annotated[str | None, Header(alias="X-CSRF-Token")] = None,
) -> Actor:
    if not token:
        raise HTTPException(401)
    actor = await load_session(resources.staff, token, kind="active")
    if actor is None or not actor.mfa_enrolled:
        raise HTTPException(401)
    if csrf_header is not None and (not csrf_cookie or csrf_header != csrf_cookie):
        raise HTTPException(401)
    return actor


def require_roles(*roles: Role) -> Callable[..., object]:
    allowed = set(roles)

    async def check(
        request: Request,
        resources: Resources,
        token: Annotated[str | None, Cookie(alias=SESSION)] = None,
        csrf_cookie: Annotated[str | None, Cookie(alias=CSRF)] = None,
        csrf_header: Annotated[str | None, Header(alias="X-CSRF-Token")] = None,
    ) -> Actor:
        if not token:
            raise HTTPException(401)
        if request.method not in {"GET", "HEAD"}:
            if not csrf_cookie or not csrf_header or csrf_header != csrf_cookie:
                raise HTTPException(401)
            actor = await load_session(resources.staff, token, kind="active", csrf=csrf_header)
        else:
            actor = await load_session(resources.staff, token, kind="active")
        if actor is None or not actor.mfa_enrolled:
            raise HTTPException(401)
        if actor.role not in allowed:
            raise HTTPException(403)
        return actor

    return check
