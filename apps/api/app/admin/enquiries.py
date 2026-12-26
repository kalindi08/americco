"""Staff enquiry review. Contact fields stay masked unless a sales role reveals them."""

from __future__ import annotations

import json
import re
from typing import Any
from uuid import UUID

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncEngine
from starlette.exceptions import HTTPException

from app.admin.contracts import EnquiryPage, EnquiryReveal, EnquiryStatus, EnquirySummary
from app.auth.service import Actor, audit
from app.core.crypto import FieldCipher, Sealed
from app.db.models import Enquiry

COLUMNS = (
    Enquiry.id,
    Enquiry.kind,
    Enquiry.status,
    Enquiry.created_at,
    Enquiry.trip,
    Enquiry.contact,
    Enquiry.wrapped_key,
    Enquiry.key_id,
)


def mask_name(value: str) -> str:
    cleaned = value.strip()
    return f"{cleaned[0]}***" if cleaned else "***"


def mask_email(value: str | None) -> str | None:
    if not value or "@" not in value:
        return None
    local, _, domain = value.partition("@")
    return f"{local[:1] or '*'}***@{domain}"


def mask_phone(value: str | None) -> str | None:
    digits = re.sub(r"\D", "", value or "")
    return f"***{digits[-4:]}" if digits else None


def _contact(cipher: FieldCipher, row: Any) -> dict[str, object]:
    opened = cipher.open(
        Sealed(row.contact, row.wrapped_key, row.key_id),
        row.id.bytes,
    )
    data = json.loads(opened)
    if not isinstance(data, dict):
        raise HTTPException(503)
    return data


def _summary(row: Any, contact: dict[str, object], *, reveal: bool) -> EnquirySummary:
    name = str(contact.get("name") or "")
    email = contact.get("email") if isinstance(contact.get("email"), str) else None
    phone = contact.get("phone") if isinstance(contact.get("phone"), str) else None
    message = str(contact.get("message") or "")
    return EnquirySummary(
        id=str(row.id),
        kind=row.kind,
        status=row.status,
        created_at=row.created_at,
        trip=row.trip,
        name=name if reveal else mask_name(name),
        email=email if reveal else mask_email(email if isinstance(email, str) else None),
        phone=phone if reveal else mask_phone(phone if isinstance(phone, str) else None),
        message=message if reveal else ("Message held until reveal" if message else ""),
        revealed=reveal,
    )


async def list_enquiries(engine: AsyncEngine, cipher: FieldCipher) -> EnquiryPage:
    async with engine.connect() as conn:
        rows = (
            await conn.execute(select(*COLUMNS).order_by(Enquiry.created_at.desc()).limit(50))
        ).all()
        items = [_summary(row, _contact(cipher, row), reveal=False) for row in rows]
        return EnquiryPage(items=items, total=len(items))


async def get_enquiry(
    engine: AsyncEngine, cipher: FieldCipher, enquiry_id: UUID, *, reveal: bool
) -> EnquirySummary:
    async with engine.connect() as conn:
        row = (await conn.execute(select(*COLUMNS).where(Enquiry.id == enquiry_id))).first()
        if row is None:
            raise HTTPException(404)
        return _summary(row, _contact(cipher, row), reveal=reveal)


async def reveal_enquiry(
    engine: AsyncEngine, cipher: FieldCipher, actor: Actor, enquiry_id: UUID
) -> EnquiryReveal:
    async with engine.begin() as conn:
        row = (await conn.execute(select(*COLUMNS).where(Enquiry.id == enquiry_id))).first()
        if row is None:
            raise HTTPException(404)
        await audit(conn, "enquiry_revealed", actor_id=actor.id, subject=str(enquiry_id))
        summary = _summary(row, _contact(cipher, row), reveal=True)
        return EnquiryReveal(**summary.model_dump())


async def set_status(
    engine: AsyncEngine,
    cipher: FieldCipher,
    actor: Actor,
    enquiry_id: UUID,
    change: EnquiryStatus,
) -> EnquirySummary:
    async with engine.begin() as conn:
        row = (await conn.execute(select(*COLUMNS).where(Enquiry.id == enquiry_id))).first()
        if row is None:
            raise HTTPException(404)
        await conn.execute(
            update(Enquiry).where(Enquiry.id == enquiry_id).values(status=change.status)
        )
        await audit(
            conn,
            "enquiry_status",
            actor_id=actor.id,
            subject=str(enquiry_id),
            meta={"status": change.status},
        )
        summary = _summary(row, _contact(cipher, row), reveal=False)
        return summary.model_copy(update={"status": change.status})
