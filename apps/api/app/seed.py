"""One-shot development worker. No customer data or production jobs."""

import asyncio
from uuid import UUID

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import create_async_engine

from app.catalog.importer import load, read
from app.core.config import DatabaseSettings
from app.db.models import Service


async def seed(settings: DatabaseSettings) -> None:
    if settings.app_env != "development" or settings.db_user != "americco_seed":
        raise RuntimeError("Only the development seed role may run this job")
    engine = create_async_engine(settings.url, hide_parameters=True, connect_args={"timeout": 5})
    try:
        async with engine.begin() as conn:
            await conn.execute(
                insert(Service).values(id=UUID(int=1), slug="local-test").on_conflict_do_nothing()
            )
            await load(conn, read())
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed(DatabaseSettings(_secrets_dir="/run/secrets")))
