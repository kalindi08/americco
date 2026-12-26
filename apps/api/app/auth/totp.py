"""RFC 6238 TOTP with a 30-second step and a one-step window."""

import base64
import hashlib
import hmac
import os
import struct
import time


def new_secret() -> str:
    return base64.b32encode(os.urandom(20)).decode("ascii").rstrip("=")


def _key(secret: str) -> bytes:
    padding = "=" * ((8 - len(secret) % 8) % 8)
    return base64.b32decode(secret + padding, casefold=True)


def code_at(secret: str, moment: int) -> str:
    digest = hmac.new(_key(secret), struct.pack(">Q", moment // 30), hashlib.sha1).digest()
    offset = digest[-1] & 0x0F
    number = struct.unpack(">I", digest[offset : offset + 4])[0] & 0x7FFFFFFF
    return f"{number % 1_000_000:06d}"


def verify(secret: str, code: str, moment: int | None = None) -> bool:
    if len(code) != 6 or not code.isdigit():
        return False
    now = int(time.time()) if moment is None else moment
    return any(hmac.compare_digest(code_at(secret, now + step * 30), code) for step in (-1, 0, 1))


def otpauth(email: str, secret: str) -> str:
    return f"otpauth://totp/Americco:{email}?secret={secret}&issuer=Americco%20Holidays&digits=6"
