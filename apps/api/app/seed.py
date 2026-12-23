"""One-shot worker: imports reviewed content, seeds labelled sample holidays, purges enquiries."""

import asyncio
from uuid import UUID

from sqlalchemy import delete, func
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import create_async_engine

from app.catalog import importer as catalog_import
from app.core.config import DatabaseSettings
from app.db.models import Enquiry, Service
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
            # Retention runs on each start until a scheduled worker exists (JOB-01).
            await conn.execute(delete(Enquiry).where(Enquiry.retention_until <= func.now()))
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed(DatabaseSettings(_secrets_dir="/run/secrets")))
