"""Staff affiliation review. Evidence references stay off the public API."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncEngine

from app.admin.contracts import AdminAffiliationPage, AdminAffiliationSummary
from app.db.models import Affiliation


async def list_affiliations(engine: AsyncEngine) -> AdminAffiliationPage:
    async with engine.connect() as conn:
        result = await conn.execute(
            select(
                Affiliation.slug,
                Affiliation.organization_name,
                Affiliation.logo_path,
                Affiliation.alt_text,
                Affiliation.affiliation_type,
                Affiliation.affiliated_entity,
                Affiliation.verification_status,
                Affiliation.evidence_ref,
                Affiliation.logo_usage_authorized,
                Affiliation.expires_at,
                Affiliation.display_order,
                Affiliation.status,
                Affiliation.public_url,
            ).order_by(Affiliation.display_order, Affiliation.organization_name)
        )
        items = [
            AdminAffiliationSummary(
                slug=row.slug,
                organization_name=row.organization_name,
                logo_path=row.logo_path,
                alt_text=row.alt_text,
                affiliation_type=row.affiliation_type,
                affiliated_entity=row.affiliated_entity,
                verification_status=row.verification_status,
                evidence_ref=row.evidence_ref,
                logo_usage_authorized=row.logo_usage_authorized,
                expires_at=row.expires_at,
                display_order=row.display_order,
                status=row.status,
                public_url=row.public_url,
            )
            for row in result
        ]
    return AdminAffiliationPage(items=items, total=len(items))
