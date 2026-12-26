"""Public affiliation filtering. Unpublished or unverified rows stay private."""

from __future__ import annotations

import re
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncConnection

from app.affiliations.contracts import PublicAffiliation, PublicAffiliationPage
from app.db.models import Affiliation

LOGO_PATH = re.compile(r"^/affiliations/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:svg|png|webp)$")


def logo_path_ok(path: str) -> bool:
    return bool(LOGO_PATH.fullmatch(path))


def is_public_affiliation(row: Any, now: datetime) -> bool:
    expires = getattr(row, "expires_at", None)
    return (
        getattr(row, "status", None) == "published"
        and getattr(row, "verification_status", None) == "verified"
        and bool(getattr(row, "logo_usage_authorized", False))
        and getattr(row, "affiliated_entity", None) == "americco"
        and (expires is None or expires > now)
        and logo_path_ok(str(getattr(row, "logo_path", "")))
    )


async def list_public(conn: AsyncConnection, now: datetime | None = None) -> PublicAffiliationPage:
    current = now or datetime.now(UTC)
    result = await conn.execute(
        select(
            Affiliation.slug,
            Affiliation.organization_name,
            Affiliation.logo_path,
            Affiliation.alt_text,
            Affiliation.affiliation_type,
            Affiliation.public_url,
            Affiliation.status,
            Affiliation.verification_status,
            Affiliation.logo_usage_authorized,
            Affiliation.affiliated_entity,
            Affiliation.expires_at,
            Affiliation.display_order,
        ).order_by(Affiliation.display_order, Affiliation.organization_name)
    )
    items = [
        PublicAffiliation(
            slug=row.slug,
            organization_name=row.organization_name,
            logo_path=row.logo_path,
            alt_text=row.alt_text,
            affiliation_type=row.affiliation_type,
            public_url=row.public_url,
        )
        for row in result
        if is_public_affiliation(row, current)
    ]
    return PublicAffiliationPage(items=items)
