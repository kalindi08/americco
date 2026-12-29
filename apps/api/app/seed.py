"""One-shot worker: imports reviewed content, seeds labelled sample holidays, purges enquiries."""

import asyncio
from pathlib import Path
from uuid import UUID

from sqlalchemy import delete, func
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import create_async_engine

from app.auth.service import ensure_local_staff
from app.catalog import importer as catalog_import
from app.core.config import DatabaseSettings
from app.db.models import Enquiry, NewsletterSubscriber, Service
from app.destinations import importer as destination_import


async def seed(settings: DatabaseSettings) -> None:
    if settings.db_user != "americco_seed":
        raise RuntimeError("Only the seed role may run this job")
    development = settings.app_env == "development"
    engine = create_async_engine(settings.url, hide_parameters=True, connect_args={"timeout": 5})
    try:
        async with engine.begin() as conn:
            catalog = catalog_import.read()
            # Media rows only: destination content references these photos.
            await catalog_import.load_photos(conn, catalog)
            await catalog_import.load_categories(conn)
            # Insert-only. Places arrive as drafts; only owner-confirmed offices are published.
            await destination_import.load(conn, destination_import.read())
            if development:
                await conn.execute(
                    insert(Service)
                    .values(id=UUID(int=1), slug="local-test")
                    .on_conflict_do_nothing()
                )
            # Labelled sample holidays have no prices and now appear on the live preview.
            await catalog_import.load_packages(conn, catalog)
            research = catalog_import.RESEARCH
            if await asyncio.to_thread(research.is_file):
                drafts = catalog_import.read(research)
                await catalog_import.load_photos(conn, drafts)
                # A startup seed has no permission to inspect commercial fields.
                # Preserve existing editorial and pricing work on every restart.
                await catalog_import.load_packages(conn, drafts, insert_only=True)
            # Retention runs on each start until a scheduled worker exists (JOB-01).
            await conn.execute(delete(Enquiry).where(Enquiry.retention_until <= func.now()))
            await conn.execute(
                delete(NewsletterSubscriber).where(
                    NewsletterSubscriber.retention_until <= func.now()
                )
            )
        if development:
            secret = Path("/run/secrets/staff_bootstrap")
            if await asyncio.to_thread(secret.is_file):
                password = (await asyncio.to_thread(secret.read_text, encoding="ascii")).strip()
                if len(password) >= 32:
                    await ensure_local_staff(engine, "editor@americco.local", password)
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed(DatabaseSettings(_secrets_dir="/run/secrets")))
