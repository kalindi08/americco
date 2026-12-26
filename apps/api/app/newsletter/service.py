"""Store newsletter consent with a sealed email. No mail provider is configured."""

import hashlib
import hmac
import json
import logging
import secrets
from datetime import datetime, timedelta
from uuid import uuid4

from sqlalchemy import insert, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncEngine

from app.core.crypto import FieldCipher
from app.db.models import NewsletterSubscriber
from app.newsletter.contracts import NewsletterSubscribe, NewsletterUnsubscribe

RETENTION = timedelta(days=180)
CONSENT_VERSION = "newsletter-preview-2026-12-26"
MIN_FILL_MS = 3000
log = logging.getLogger("americco.newsletter")
log.setLevel(logging.INFO)
if not log.handlers:
    log.addHandler(logging.StreamHandler())
log.propagate = False


def is_automated(payload: NewsletterSubscribe) -> bool:
    return bool(payload.website) or payload.elapsed_ms < MIN_FILL_MS


def normalize_email(value: str) -> str:
    return value.strip().lower()


def email_digest(email: str, key: bytes) -> bytes:
    return hmac.digest(key, normalize_email(email).encode(), "sha256")


def token_digest(token: str) -> bytes:
    return hashlib.sha256(token.encode()).digest()


def new_token() -> str:
    return secrets.token_urlsafe(24)


async def subscribe(
    engine: AsyncEngine,
    cipher: FieldCipher,
    key: bytes,
    payload: NewsletterSubscribe,
    now: datetime,
) -> tuple[str, str | None]:
    digest = email_digest(payload.email, key)
    token = new_token()
    hashed = token_digest(token)
    async with engine.begin() as conn:
        existing = (
            await conn.execute(
                select(
                    NewsletterSubscriber.id,
                    NewsletterSubscriber.status,
                ).where(NewsletterSubscriber.email_hash == digest)
            )
        ).first()
        if existing and existing.status == "active":
            return "already", None
        if existing:
            await conn.execute(
                update(NewsletterSubscriber)
                .where(NewsletterSubscriber.id == existing.id)
                .values(
                    status="active",
                    consent_at=now,
                    consent_version=CONSENT_VERSION,
                    unsubscribe_token_hash=hashed,
                    unsubscribed_at=None,
                    retention_until=now + RETENTION,
                )
            )
            record = existing.id
        else:
            record = uuid4()
            sealed = cipher.seal(
                json.dumps({"email": normalize_email(payload.email)}).encode(),
                record.bytes,
            )
            try:
                await conn.execute(
                    insert(NewsletterSubscriber).values(
                        id=record,
                        email_hash=digest,
                        email=sealed.ciphertext,
                        wrapped_key=sealed.wrapped_key,
                        key_id=sealed.key_id,
                        consent_version=CONSENT_VERSION,
                        consent_at=now,
                        status="active",
                        unsubscribe_token_hash=hashed,
                        created_at=now,
                        retention_until=now + RETENTION,
                    )
                )
            except IntegrityError:
                return "already", None
    log.info(json.dumps({"event": "newsletter_outbox", "id": str(record)}))
    return "subscribed", token


async def unsubscribe(engine: AsyncEngine, payload: NewsletterUnsubscribe, now: datetime) -> bool:
    hashed = token_digest(payload.token)
    async with engine.begin() as conn:
        row = (
            await conn.execute(
                select(NewsletterSubscriber.id, NewsletterSubscriber.status).where(
                    NewsletterSubscriber.unsubscribe_token_hash == hashed
                )
            )
        ).first()
        if row is None:
            return False
        if row.status != "unsubscribed":
            await conn.execute(
                update(NewsletterSubscriber)
                .where(NewsletterSubscriber.id == row.id)
                .values(status="unsubscribed", unsubscribed_at=now)
            )
    return True
