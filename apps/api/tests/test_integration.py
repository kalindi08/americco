"""INF-02. Only run via the checks service against the local Compose project."""

import asyncio
from uuid import uuid4

import pytest
from httpx2 import AsyncClient
from sqlalchemy import select, text

from app.core.limits import WINDOW
from app.core.runtime import Runtime, lifespan
from app.db.models import Service
from app.main import app


@pytest.mark.integration
def test_stack() -> None:
    asyncio.run(check_stack())


async def check_stack() -> None:
    async with AsyncClient(base_url="http://api:8000", trust_env=False) as client:
        for route in ("/health/live", "/health/ready", "/api/v1/status"):
            result = await client.get(route)
            assert result.status_code == 200
            assert result.headers["cache-control"] == "no-store"
        assert result.json()["partner"]["handoff"] is False
    async with lifespan(app):
        runtime: Runtime = app.state.runtime
        async with runtime.engine.connect() as conn:
            seed = await conn.execute(select(Service.enabled).where(Service.slug == "local-test"))
            assert seed.scalar_one() is False
            rights = await conn.scalar(
                text("SELECT has_table_privilege(current_user, 'services', 'INSERT,UPDATE,DELETE')")
            )
            assert rights is False
        # Independent, expiring test key. Concurrent requests must share the same quota.
        key = f"read:{uuid4().hex}"

        async def attempt() -> int:
            return int(await runtime.redis.eval(WINDOW, 1, key, 2, uuid4().hex))

        values = await asyncio.gather(*(attempt() for _ in range(6)))
        assert values.count(0) == 2
        assert all(0 <= delay <= 60 for delay in values)
