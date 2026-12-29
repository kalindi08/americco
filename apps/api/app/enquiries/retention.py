"""Remove expired enquiry records even when there are no new deployments."""

import asyncio

from sqlalchemy import delete, func
from sqlalchemy.ext.asyncio import create_async_engine

from app.core.config import DatabaseSettings
from app.db.models import Enquiry


async def run() -> None:
    settings = DatabaseSettings(_secrets_dir="/run/secrets")
    if settings.db_user != "americco_seed":
        raise RuntimeError("Expected the existing expiry job role")
    engine = create_async_engine(settings.url, hide_parameters=True, pool_pre_ping=True)
    try:
        while True:
            async with engine.begin() as conn:
                await conn.execute(delete(Enquiry).where(Enquiry.retention_until <= func.now()))
            await asyncio.sleep(3600)
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(run())
