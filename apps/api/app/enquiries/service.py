import asyncio
import json
from datetime import datetime, timedelta
from uuid import uuid4

from sqlalchemy import insert
from sqlalchemy.ext.asyncio import AsyncEngine

from app.core.crypto import FieldCipher
from app.db.models import Enquiry
from app.enquiries.contracts import EnquiryRequest

# Placeholder until the owner approves retention and the privacy notice (DISC-05).
RETENTION = timedelta(days=180)
CONSENT_VERSION = "preview-2026-12-22"
MIN_FILL_MS = 3000


def is_automated(enquiry: EnquiryRequest) -> bool:
    return bool(enquiry.website) or enquiry.elapsed_ms < MIN_FILL_MS


def contact_bytes(enquiry: EnquiryRequest) -> bytes:
    fields = enquiry.model_dump(include={"name", "email", "phone", "contact_by", "message"})
    return json.dumps(fields, separators=(",", ":"), sort_keys=True).encode()


async def store(
    engine: AsyncEngine, cipher: FieldCipher, enquiry: EnquiryRequest, now: datetime
) -> None:
    record = uuid4()
    sealed = cipher.seal(contact_bytes(enquiry), record.bytes)
    async with asyncio.timeout(3):
        async with engine.begin() as conn:
            # No RETURNING: the intake role has no read access.
            await conn.execute(
                insert(Enquiry).values(
                    id=record,
                    kind=enquiry.trip.kind,
                    trip=enquiry.trip.model_dump(mode="json"),
                    contact=sealed.ciphertext,
                    wrapped_key=sealed.wrapped_key,
                    key_id=sealed.key_id,
                    consent_version=CONSENT_VERSION,
                    created_at=now,
                    retention_until=now + RETENTION,
                )
            )
