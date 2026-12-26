import asyncio
import json
import logging
from datetime import datetime, timedelta
from uuid import UUID, uuid4

from sqlalchemy import insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncEngine

from app.core.crypto import FieldCipher
from app.db.models import Enquiry
from app.enquiries.contracts import EnquiryRequest

# Placeholder until the owner approves retention and the privacy notice (DISC-05).
RETENTION = timedelta(days=180)
CONSENT_VERSION = "preview-2026-12-22"
MIN_FILL_MS = 3000
log = logging.getLogger("americco.enquiries")
log.setLevel(logging.INFO)
if not log.handlers:
    log.addHandler(logging.StreamHandler())
log.propagate = False


def is_automated(enquiry: EnquiryRequest) -> bool:
    return bool(enquiry.website) or enquiry.elapsed_ms < MIN_FILL_MS


def contact_bytes(enquiry: EnquiryRequest) -> bytes:
    fields = enquiry.model_dump(include={"name", "email", "phone", "contact_by", "message"})
    return json.dumps(fields, separators=(",", ":"), sort_keys=True).encode()


async def store(
    engine: AsyncEngine, cipher: FieldCipher, enquiry: EnquiryRequest, now: datetime
) -> UUID:
    record = uuid4()
    public = enquiry.idempotency_key or record
    sealed = cipher.seal(contact_bytes(enquiry), record.bytes)
    try:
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
                        idempotency_key=enquiry.idempotency_key,
                    )
                )
    except IntegrityError:
        if enquiry.idempotency_key is None:
            raise
        return enquiry.idempotency_key
    # Local outbox until an owner-named mail provider exists (JOB-01). No contact fields.
    log.info(json.dumps({"event": "enquiry_outbox", "kind": enquiry.trip.kind, "id": str(record)}))
    return public
