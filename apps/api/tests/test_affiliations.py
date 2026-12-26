"""Phase 7: public affiliation filtering stays limited to verified Americco marks."""

from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

from app.affiliations.service import is_public_affiliation, logo_path_ok

NOW = datetime(2026, 12, 26, tzinfo=UTC)


def row(**overrides: object) -> SimpleNamespace:
    values: dict[str, object] = {
        "status": "published",
        "verification_status": "verified",
        "logo_usage_authorized": True,
        "affiliated_entity": "americco",
        "expires_at": None,
        "logo_path": "/affiliations/fixture-mark.svg",
    }
    values.update(overrides)
    return SimpleNamespace(**values)


def test_logo_path_rejects_remote_or_parent_paths() -> None:
    assert logo_path_ok("/affiliations/fixture-mark.svg")
    assert not logo_path_ok("https://example.test/logo.svg")
    assert not logo_path_ok("/affiliations/../secret.svg")
    assert not logo_path_ok("/affiliations/Fixture.svg")


def test_public_filter_requires_verified_authorized_americco_records() -> None:
    assert is_public_affiliation(row(), NOW)
    assert not is_public_affiliation(row(status="draft"), NOW)
    assert not is_public_affiliation(row(verification_status="unverified"), NOW)
    assert not is_public_affiliation(row(logo_usage_authorized=False), NOW)
    assert not is_public_affiliation(row(affiliated_entity="fastmytrip"), NOW)
    assert not is_public_affiliation(row(expires_at=NOW - timedelta(days=1)), NOW)
    assert is_public_affiliation(row(expires_at=NOW + timedelta(days=1)), NOW)
