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
local span = tonumber(ARGV[3] or '60000')
redis.call('ZREMRANGEBYSCORE', key, '-inf', ms - span)
if redis.call('ZCARD', key) >= tonumber(ARGV[1]) then
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  return math.max(1, math.ceil((oldest[2] + span - ms) / 1000))
end
redis.call('ZADD', key, ms, ARGV[2])
redis.call('PEXPIRE', key, span)
return 0
"""


type ReadScope = Literal[
    "status",
    "airports",
    "flight_capabilities",
    "flight_preview",
    "catalog",
    "enquiry",
    "newsletter",
    "staff_login",
]
QUOTAS = {
    "flight_preview": 30,
    "catalog": 240,
    "enquiry": 20,
    "newsletter": 10,
    "staff_login": 10,
}
# The Redis ACL only admits read:* keys, so enquiry quotas share that prefix.
# The API sees the web server, not the visitor: per-visitor limits wait for RATE-01.
WINDOWS_MS = {"enquiry": 15 * 60_000, "newsletter": 15 * 60_000, "staff_login": 15 * 60_000}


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
    span = WINDOWS_MS.get(scope, 60_000)
    try:
        async with asyncio.timeout(2):
            delay = await resources.redis.eval(
                WINDOW, 1, key, quota, request.state.request_id, span
            )
    except (RedisError, OSError) as exc:
        raise HTTPException(503) from exc
    if delay:
        raise HTTPException(429, headers={"Retry-After": str(delay)})
