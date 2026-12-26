from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, Header, Request, Response
from sqlalchemy import select
from starlette.exceptions import HTTPException

from app.auth.contracts import LoginRequest, LoginResult, SessionView, TotpRequest
from app.auth.deps import CSRF, PENDING, SESSION, cookie_args, current_actor, pending_actor
from app.auth.models import StaffUser
from app.auth.service import (
    Actor,
    _user_from_row,
    confirm_mfa,
    enroll,
    load_session,
    login,
    logout,
    view,
)
from app.core.http import Error
from app.core.limits import check_read_limit
from app.core.runtime import Runtime, runtime

router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Staff"],
    responses={code: {"model": Error} for code in (401, 403, 422, 429, 500, 503)},
)
Resources = Annotated[Runtime, Depends(runtime)]


def _set_session(response: Response, issued: object, *, pending: bool, secure: bool) -> None:
    from app.auth.service import Issued

    assert isinstance(issued, Issued)
    args = cookie_args(secure)
    max_age = int((issued.expires - datetime.now(UTC)).total_seconds())
    name = PENDING if pending else SESSION
    other = SESSION if pending else PENDING
    response.set_cookie(name, issued.token, max_age=max_age, **args)  # type: ignore[arg-type]
    response.set_cookie(CSRF, issued.csrf, max_age=max_age, **args)  # type: ignore[arg-type]
    response.delete_cookie(other, path="/")


def _clear(response: Response) -> None:
    for name in (SESSION, PENDING, CSRF):
        response.delete_cookie(name, path="/")


@router.post("/login", status_code=200)
async def staff_login(
    request: Request, body: LoginRequest, resources: Resources, response: Response
) -> LoginResult:
    await check_read_limit(request, resources, "staff_login")
    result, issued = await login(
        resources.staff,
        body.email,
        body.password.get_secret_value(),
        datetime.now(UTC),
    )
    if issued is None:
        raise HTTPException(401)
    _set_session(response, issued, pending=True, secure=resources.settings.app_env == "production")
    return result


@router.post("/mfa/enroll")
async def staff_enroll(
    resources: Resources, actor: Annotated[Actor, Depends(pending_actor)]
) -> LoginResult:
    if actor.mfa_enrolled:
        raise HTTPException(403)
    return await enroll(resources.staff, resources.cipher, actor, datetime.now(UTC))


@router.post("/mfa")
async def staff_mfa(
    body: TotpRequest,
    resources: Resources,
    response: Response,
    actor: Annotated[Actor, Depends(pending_actor)],
) -> LoginResult:
    result, issued = await confirm_mfa(
        resources.staff, resources.cipher, actor, body.code, datetime.now(UTC)
    )
    if issued is None:
        raise HTTPException(401)
    _set_session(response, issued, pending=False, secure=resources.settings.app_env == "production")
    return result


@router.get("/session")
async def staff_session(
    resources: Resources, actor: Annotated[Actor, Depends(current_actor)]
) -> SessionView:
    async with resources.staff.connect() as conn:
        found = (await conn.execute(select(StaffUser).where(StaffUser.id == actor.id))).first()
    if found is None:
        raise HTTPException(401)
    return view(_user_from_row(found))


@router.post("/logout", status_code=204)
async def staff_logout(
    resources: Resources,
    response: Response,
    token: Annotated[str | None, Cookie(alias=SESSION)] = None,
    pending: Annotated[str | None, Cookie(alias=PENDING)] = None,
    csrf_cookie: Annotated[str | None, Cookie(alias=CSRF)] = None,
    csrf_header: Annotated[str | None, Header(alias="X-CSRF-Token")] = None,
) -> None:
    now = datetime.now(UTC)
    raw = token or pending
    if raw and csrf_cookie and csrf_header and csrf_header == csrf_cookie:
        actor = await load_session(resources.staff, raw, csrf=csrf_header)
        if actor:
            await logout(resources.staff, actor, now)
    _clear(response)
    response.status_code = 204
