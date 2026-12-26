"""Create private Compose inputs once. Never print, overwrite or commit secrets."""

import hashlib
import os
import secrets
from pathlib import Path

folder = Path(__file__).resolve().parents[1] / ".local"
folder.mkdir(mode=0o700, exist_ok=True)
for name in (
    "postgres_admin",
    "reader",
    "migrator",
    "seed",
    "intake",
    "staff",
    "staff_bootstrap",
    "redis_password",
    "rate_key",
    "enquiry_key",
):
    path = folder / name
    if not path.exists():
        with path.open("x", encoding="ascii") as key:
            key.write(secrets.token_hex(32))
        # Containers use different non-root UIDs. The parent directory is private.
        os.chmod(path, 0o644)

acl = folder / "redis_acl"
if not acl.exists():
    digest = hashlib.sha256((folder / "redis_password").read_bytes()).hexdigest()
    with acl.open("x", encoding="ascii") as out:
        out.write(
            f"user default on #{digest} ~read:* +ping +eval +time +zremrangebyscore "
            "+zcard +zrange +zadd +pexpire +client|setinfo +hello\n"
        )
    os.chmod(acl, 0o644)
