"""One-shot development worker: seeds samples and removes expired enquiries."""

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
    if settings.app_env != "development" or settings.db_user != "americco_seed":
        raise RuntimeError("Only the development seed role may run this job")
    engine = create_async_engine(settings.url, hide_parameters=True, connect_args={"timeout": 5})
    try:
        async with engine.begin() as conn:
            await conn.execute(
                insert(Service).values(id=UUID(int=1), slug="local-test").on_conflict_do_nothing()
            )
            catalog = catalog_import.read()
            await catalog_import.load_photos(conn, catalog)
            await destination_import.load(conn, destination_import.read())
            await catalog_import.load_packages(conn, catalog)
            # Retention runs on each start until a scheduled worker exists (JOB-01).
            await conn.execute(delete(Enquiry).where(Enquiry.retention_until <= func.now()))
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed(DatabaseSettings(_secrets_dir="/run/secrets")))
