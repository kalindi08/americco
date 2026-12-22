import asyncio
import hmac
from typing import Literal

from fastapi import Request
from redis.exceptions import RedisError
from starlette.exceptions import HTTPException

from app.core.runtime import Runtime

# One atomic rolling window across API replicas. Redis supplies the clock.
WINDOW = """
local now = redis.call('TIME')
local ms = now[1] * 1000 + math.floor(now[2] / 1000)
local key = KEYS[1]
redis.call('ZREMRANGEBYSCORE', key, '-inf', ms - 60000)
if redis.call('ZCARD', key) >= tonumber(ARGV[1]) then
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  return math.max(1, math.ceil((oldest[2] + 60000 - ms) / 1000))
end
redis.call('ZADD', key, ms, ARGV[2])
redis.call('PEXPIRE', key, 60000)
return 0
"""


type ReadScope = Literal["status", "airports", "flight_capabilities", "flight_preview", "catalog"]
QUOTAS = {"flight_preview": 30, "catalog": 240}


async def check_read_limit(
    request: Request, resources: Runtime, scope: ReadScope = "status"
) -> None:
    # Uvicorn runs with --no-proxy-headers. Only the TCP peer is trusted.
    peer = request.client.host if request.client else "unknown"
    digest = hmac.digest(
        resources.settings.rate_key.get_secret_value().encode(), peer.encode(), "sha256"
    ).hex()
    key = f"read:{digest}" if scope == "status" else f"read:{scope}:{digest}"
    quota = QUOTAS.get(scope, 120)
    try:
        async with asyncio.timeout(2):
            delay = await resources.redis.eval(WINDOW, 1, key, quota, request.state.request_id)
    except (RedisError, OSError) as exc:
        raise HTTPException(503) from exc
    if delay:
        raise HTTPException(429, headers={"Retry-After": str(delay)})
