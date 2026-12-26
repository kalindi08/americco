"""Staff newsletter review. Emails stay masked unless a sales role reveals them."""

from __future__ import annotations

import json
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncEngine
from starlette.exceptions import HTTPException

from app.admin.contracts import NewsletterPage, NewsletterReveal, NewsletterSummary
from app.admin.enquiries import mask_email
from app.auth.service import Actor, audit
from app.core.crypto import FieldCipher, Sealed
from app.db.models import NewsletterSubscriber

COLUMNS = (
    NewsletterSubscriber.id,
    NewsletterSubscriber.status,
    NewsletterSubscriber.consent_at,
    NewsletterSubscriber.created_at,
    NewsletterSubscriber.email,
    NewsletterSubscriber.wrapped_key,
    NewsletterSubscriber.key_id,
)


def _email(cipher: FieldCipher, row: Any) -> str:
    opened = cipher.open(Sealed(row.email, row.wrapped_key, row.key_id), row.id.bytes)
    data = json.loads(opened)
    email = data.get("email") if isinstance(data, dict) else None
    if not isinstance(email, str):
        raise HTTPException(503)
    return email


def _summary(row: Any, email: str, *, reveal: bool) -> NewsletterSummary:
    return NewsletterSummary(
        id=str(row.id),
        status=row.status,
        consent_at=row.consent_at,
        created_at=row.created_at,
        email=email if reveal else (mask_email(email) or "***"),
        revealed=reveal,
    )


async def list_subscribers(engine: AsyncEngine, cipher: FieldCipher) -> NewsletterPage:
    async with engine.connect() as conn:
        rows = (
            await conn.execute(
                select(*COLUMNS).order_by(NewsletterSubscriber.created_at.desc()).limit(50)
            )
        ).all()
        items = [_summary(row, _email(cipher, row), reveal=False) for row in rows]
        return NewsletterPage(items=items, total=len(items))


async def reveal_subscriber(
    engine: AsyncEngine, cipher: FieldCipher, actor: Actor, subscriber_id: UUID
) -> NewsletterReveal:
    async with engine.begin() as conn:
        row = (
            await conn.execute(select(*COLUMNS).where(NewsletterSubscriber.id == subscriber_id))
        ).first()
        if row is None:
            raise HTTPException(404)
        await audit(conn, "newsletter_revealed", actor_id=actor.id, subject=str(subscriber_id))
        summary = _summary(row, _email(cipher, row), reveal=True)
        return NewsletterReveal(**summary.model_dump())
