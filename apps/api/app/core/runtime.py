import asyncio
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from dataclasses import dataclass
from pathlib import Path

from fastapi import FastAPI, Request
from redis.asyncio import Redis
from redis.asyncio.retry import Retry
from redis.backoff import NoBackoff
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

from app.core.config import Settings
from app.core.crypto import FieldCipher
from app.db.models import Service
from app.integrations.fastmytrip import FastMyTrip, adapter


@dataclass(frozen=True)
class Runtime:
    engine: AsyncEngine
    intake: AsyncEngine
    staff: AsyncEngine
    cipher: FieldCipher
    redis: Redis
    partner: FastMyTrip
    settings: Settings

    async def check(self) -> None:
        async with asyncio.timeout(3):
            async with self.engine.connect() as conn:
                # Verify schema and permissions, including on an empty database.
                await conn.execute(select(Service.id).limit(1))
            async with self.intake.connect() as conn:
                await conn.execute(text("SELECT 1"))
            async with self.staff.connect() as conn:
                await conn.execute(text("SELECT 1"))
            await self.redis.ping()


def runtime(request: Request) -> Runtime:
    resources: Runtime = request.app.state.runtime
    return resources


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    secrets = Path("/run/secrets")
    settings = Settings(_secrets_dir=secrets if await asyncio.to_thread(secrets.is_dir) else None)
    pool = {
        "max_overflow": 0,
        "pool_timeout": 2,
        "connect_args": {"timeout": 2, "command_timeout": 2},
        "pool_pre_ping": True,
        "hide_parameters": True,
    }
    engine = create_async_engine(settings.url, pool_size=4, **pool)
    intake = create_async_engine(settings.intake_url, pool_size=2, **pool)
    staff = create_async_engine(settings.staff_url, pool_size=2, **pool)
    cipher = FieldCipher(settings.enquiry_key_bytes, "local-v1")
    redis = Redis(
        host=settings.redis_host,
        password=settings.redis_password.get_secret_value(),
        socket_connect_timeout=1,
        socket_timeout=1,
        max_connections=12,
        retry=Retry(NoBackoff(), 0),
    )
    app.state.runtime = Runtime(engine, intake, staff, cipher, redis, adapter(settings), settings)
    try:
        yield
    finally:
        await redis.aclose()
        await engine.dispose()
        await intake.dispose()
        await staff.dispose()
