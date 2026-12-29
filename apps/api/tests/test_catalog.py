"""DATA-01 / API-01, FR-02, FR-03: published catalogue reads and the validated import file."""

import json
from collections.abc import AsyncIterator, Iterator
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import ClauseElement
from sqlalchemy.exc import OperationalError

from app.catalog import export_preview, queries
from app.catalog.contracts import DestinationRef, PackagePage, PackageSummary
from app.catalog.importer import Catalog, ObservationIn, read
from app.main import app


@asynccontextmanager
async def no_database(resources: object) -> AsyncIterator[object]:
    yield object()


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    for field in ("DB_PASSWORD", "REDIS_PASSWORD", "RATE_KEY", "INTAKE_PASSWORD", "STAFF_PASSWORD"):
        monkeypatch.setenv(field, "x" * 40)
    monkeypatch.setenv("ENQUIRY_KEY", "ab" * 32)
    monkeypatch.setenv("APP_ENV", "development")
    with TestClient(app) as http:
        with (
            patch.object(app.state.runtime.redis, "eval", AsyncMock(return_value=0)),
            patch("app.api.v1.catalog.connection", no_database),
        ):
            yield http


SUMMARY = PackageSummary(
    slug="island-days-in-krabi",
    title="Island days in Krabi",
    destination=DestinationRef(
        name="Krabi", country="Thailand", path="/destinations/thailand/krabi"
    ),
    duration_days=5,
    style="beach",
    stops=["Ao Nang", "Railay"],
    photo=None,
    price=None,
    source="sample",
)


@pytest.mark.parametrize(
    "path",
    [
        "/api/v1/packages?limit=25",
        "/api/v1/packages?limit=0",
        "/api/v1/packages?offset=1001",
        "/api/v1/packages?style=desert",
        "/api/v1/packages?category=cruise",
        "/api/v1/packages?country=Not%20A%20Slug",
        "/api/v1/packages?destination=thailand",
        "/api/v1/packages?min_days=8&max_days=5",
        "/api/v1/packages?min_days=61",
        "/api/v1/packages?sort=popular",
        "/api/v1/packages?q=",
        "/api/v1/packages?q=" + "a" * 81,
        "/api/v1/packages?min_price=9&max_price=2",
        "/api/v1/packages?featured=maybe",
        "/api/v1/packages?redirect=https://unsafe.invalid",
        "/api/v1/packages/Not_A_Slug",
        "/api/v1/packages/" + "a" * 65,
        "/api/v1/packages/island-days-in-krabi?preview=1",
    ],
)
def test_rejects_invalid_queries(client: TestClient, path: str) -> None:
    with (
        patch.object(queries, "packages") as listing,
        patch.object(queries, "package") as detail,
    ):
        result = client.get(path)
    assert result.status_code == 422
    assert result.json()["code"] == "invalid_input"
    assert "unsafe" not in result.text and "Not_A_Slug" not in result.text
    listing.assert_not_called()
    detail.assert_not_called()


def test_listing_shape_and_filters(client: TestClient) -> None:
    page = PackagePage(items=[SUMMARY], total=1, offset=0, limit=12)
    with patch.object(queries, "packages", AsyncMock(return_value=page)) as listing:
        result = client.get("/api/v1/packages?country=thailand&style=beach&min_days=5")
    assert result.status_code == 200
    assert result.headers["cache-control"] == "no-store"
    assert result.json()["items"][0]["stops"] == ["Ao Nang", "Railay"]
    query = listing.await_args_list[0].args[1]
    assert (query.country, query.style, query.min_days, query.max_days) == (
        "thailand",
        "beach",
        5,
        None,
    )
    with patch.object(queries, "packages", AsyncMock(return_value=page)) as listing:
        result = client.get("/api/v1/packages?category=india&featured=true&q=Rajasthan&sort=title")
    assert result.status_code == 200
    query = listing.await_args_list[0].args[1]
    assert (query.category, query.featured, query.q, query.sort) == (
        "india",
        True,
        "Rajasthan",
        "title",
    )


def test_unknown_or_unpublished_is_not_found(client: TestClient) -> None:
    path = "/api/v1/packages/missing-trip"
    with patch.object(queries, "package", AsyncMock(return_value=None)):
        result = client.get(path)
    assert result.status_code == 404
    assert result.json()["code"] == "not_found"
    assert path.rsplit("/", 1)[1] not in result.text


@pytest.mark.parametrize(
    "failure",
    [
        OperationalError("SELECT", {}, Exception("private-value")),
        OSError("private-value"),
        TimeoutError(),
    ],
)
def test_database_outage(client: TestClient, failure: Exception) -> None:
    with patch.object(queries, "packages", AsyncMock(side_effect=failure)):
        result = client.get("/api/v1/packages")
    assert result.status_code == 503
    assert "private-value" not in result.text


def test_samples_on_preview_and_hidden_in_test(client: TestClient) -> None:
    page = PackagePage(items=[], total=0, offset=0, limit=12)
    with patch.object(queries, "packages", AsyncMock(return_value=page)) as listing:
        client.get("/api/v1/packages")
        with patch.object(app.state.runtime.settings, "app_env", "production"):
            client.get("/api/v1/packages")
        with patch.object(app.state.runtime.settings, "app_env", "test"):
            client.get("/api/v1/packages")
    assert [call.args[2] for call in listing.await_args_list] == [True, True, False]


def test_catalogue_has_its_own_rate_limit(client: TestClient) -> None:
    limit = AsyncMock(return_value=7)
    with patch.object(app.state.runtime.redis, "eval", limit):
        result = client.get("/api/v1/packages")
    assert result.status_code == 429
    assert result.headers["retry-after"] == "7"
    key, quota = limit.await_args_list[0].args[2:4]
    assert key.startswith("read:catalog:") and quota == 240


def sql(clause: ClauseElement) -> str:
    return str(clause.compile(compile_kwargs={"literal_binds": True}))


def test_visibility_rules() -> None:
    public = sql(queries.visible_package(samples=False))
    for rule in (
        "packages.status = 'published'",
        "packages.published_at <= now()",
        "countries.published_at <= now()",
        "packages.city_id IS NULL",
        "packages.source != 'sample'",
        "countries.source != 'sample'",
        "cities.source != 'sample'",
    ):
        assert rule in public
    preview = sql(queries.visible_package(samples=True))
    assert "source" not in preview and "countries.status = 'review'" in preview
    assert "draft" not in preview


def catalog(**changes: Any) -> dict[str, Any]:
    data: dict[str, Any] = read().model_dump(mode="json")
    data.update(changes)
    return data


def test_sample_file() -> None:
    samples = read()
    published = [p for p in samples.packages if p.status == "published"]
    assert samples.source == "sample"
    assert len(published) == 6 and len(samples.packages) == 7
    assert all(package.price is None for package in samples.packages)
    assert all(
        [day.day for day in package.itinerary] == list(range(1, package.duration_days + 1))
        for package in samples.packages
    )
    omitted = Catalog.model_validate(
        {
            **samples.model_dump(mode="json"),
            "packages": [
                {key: value for key, value in package.items() if key != "status"}
                for package in samples.model_dump(mode="json")["packages"]
            ],
        }
    )
    assert all(package.status == "draft" for package in omitted.packages)
    published = [package for package in samples.packages if package.status == "published"]
    assert all(package.featured and package.categories for package in published)
    assert {category for package in published for category in package.categories} == {
        "india",
        "international",
    }


def test_research_file() -> None:
    from app.catalog.importer import RESEARCH

    drafts = read(RESEARCH)
    assert drafts.source == "research"
    assert {category for package in drafts.packages for category in package.categories} == {
        "israel",
        "india",
        "international",
        "pilgrimage",
    }
    assert all(package.status == "draft" and package.price is None for package in drafts.packages)
    assert all(
        [day.day for day in package.itinerary] == list(range(1, package.duration_days + 1))
        for package in drafts.packages
    )
    assert all(photo.licence and photo.creator for photo in drafts.photos)
    assert "mumbai-coast-draft" in {package.slug for package in drafts.packages}
    counts = {
        category: sum(category in package.categories for package in drafts.packages)
        for category in ("israel", "india", "international", "pilgrimage")
    }
    assert counts == {"israel": 25, "india": 75, "international": 100, "pilgrimage": 5}
    assert len(drafts.packages) == 200
    assert sum(len(package.market_observations) for package in drafts.packages) >= 150
    assert all(package.duration_nights is not None for package in drafts.packages)
    assert all(package.short_description and package.route for package in drafts.packages)
    assert all(len(package.photos) >= 4 for package in drafts.packages)


def test_bulk_references_remain_private_and_unverified() -> None:
    from app.catalog.build_bulk import ROUTES
    from app.catalog.importer import RESEARCH

    packages = {package.slug: package for package in read(RESEARCH).packages}
    for route in ROUTES:
        draft = packages[str(route["slug"])]
        assert draft.last_verified_at is None
        assert draft.market_min_minor is draft.market_max_minor is None
        assert draft.suggested_price_minor is None
        assert draft.itinerary[-1].accommodation is None
        refs = draft.market_observations
        assert len({item.source_url for item in refs}) == len(refs)
        for item in refs:
            assert item.duration_days and abs(item.duration_days - draft.duration_days) <= 2
            assert item.conditions and item.occupancy is None
            assert item.flights_included is item.taxes_included is None
    assert all(
        "Ranthambore" in (item.conditions or "") and "golden-triangle" not in item.source_url
        for item in packages["ranthambore-safari-draft"].market_observations
    )
    delhi = packages["delhi-monuments-draft"]
    assert all("delhi" in item.source_url.lower() for item in delhi.market_observations)
    assert all(row.market_observations for row in packages.values())
    sources = {photo.key: photo.source for photo in read(RESEARCH).photos}
    for row in packages.values():
        assert len({sources[key] for key in row.photos}) == len(row.photos)


@pytest.mark.parametrize("insert_only", [True, False])
def test_existing_protected_package_skips_all_children(insert_only: bool) -> None:
    import asyncio

    from app.catalog.importer import RESEARCH, load_packages

    catalog = read(RESEARCH)
    conn = AsyncMock()
    # Neither the insert nor a guarded refresh returns a writable parent.
    conn.scalar.return_value = None
    one = catalog.model_copy(update={"packages": catalog.packages[:1]})
    assert asyncio.run(load_packages(conn, one, insert_only=insert_only)) == 0
    assert conn.scalar.await_count == (1 if insert_only else 2)
    conn.execute.assert_not_awaited()


def test_import_rejects_inconsistent_data() -> None:
    data = catalog()
    package = data["packages"][0]
    later = (datetime.now(UTC) + timedelta(days=30)).isoformat()
    for broken in (
        {**package, "photos": ["unknown-photo"]},
        {**package, "country": "Not A Slug"},
        {**package, "city": "atlantis city"},
        {**package, "itinerary": [{"day": 9, "title": "Beyond the trip"}]},
        {**package, "itinerary": [{"day": 2, "title": "B"}, {"day": 1, "title": "A"}]},
        {**package, "price": {"amount_minor": 100, "currency": "INR", "valid_until": later}},
        {**package, "price": {**dict.fromkeys(("amount_minor",), 0)}},
        {**package, "booking_url": "https://unsafe.invalid"},
    ):
        with pytest.raises(ValidationError):
            Catalog.model_validate(catalog(packages=[broken]))
    with pytest.raises(ValidationError):
        Catalog.model_validate(catalog(packages=[package, package]))
    with pytest.raises(ValidationError):
        Catalog.model_validate(catalog(source="scraped"))
    research = {
        "source": "research",
        "photos": [photo for photo in data["photos"] if photo["key"] in package["photos"]],
        "packages": [
            {
                **package,
                "status": "draft",
                "price": None,
                "categories": ["india"],
                "source_urls": ["https://www.incredibleindia.org/"],
                "duration_nights": package["duration_days"] - 1,
                "short_description": "A draft India circuit for editor review.",
                "route": "Delhi to Agra and Jaipur",
                "itinerary": [
                    {"day": day, "title": f"Day {day}"}
                    for day in range(1, package["duration_days"] + 1)
                ],
            }
        ],
    }
    Catalog.model_validate(research)
    with pytest.raises(ValidationError):
        Catalog.model_validate(
            {
                **research,
                "packages": [
                    {
                        **research["packages"][0],
                        "itinerary": [{"day": 1, "title": "Only the first day"}],
                    }
                ],
            }
        )


def test_local_snapshot_keeps_market_references_separate_from_sales(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    output = tmp_path / "catalogue.json"
    monkeypatch.setattr(export_preview, "OUTPUT", output)
    export_preview.main()
    snapshot = json.loads(output.read_text(encoding="utf-8"))
    rows = snapshot["rows"]
    assert len(snapshot["samples"]) == 6
    assert all(
        ref["currency"] == "INR" and ref["basis"] == "per_person"
        for ref in snapshot["samples"].values()
    )
    assert len(rows) == len({row["summary"]["slug"] for row in rows}) == 200
    assert any(row["summary"]["slug"] == "jerusalem-old-city-draft" for row in rows)
    for row in rows:
        summary, detail = row["summary"], row["detail"]
        assert summary["price"] is None
        assert summary["indication"] == detail["references"][0]
        assert len(detail["itinerary"]) == summary["duration_days"]
        for reference in detail["references"]:
            assert reference["currency"] == "INR"
            assert reference["basis"] == "per_person"
            assert reference["amount_minor"] > 0
            assert set(reference) == {
                "fx_date",
                "amount_minor",
                "currency",
                "duration_days",
                "basis",
                "checked_at",
            }


def test_preview_fx_preserves_units_and_rejects_group_totals() -> None:
    ref = ObservationIn.model_validate(
        {
            "source_website": "Fixture",
            "source_url": "https://example.org/itinerary",
            "checked_at": "2026-12-27T12:00:00Z",
            "basis": "per_person",
            "currency": "USD",
            "displayed_price_minor": 95800,
        }
    )
    assert export_preview.comparison(ref)["amount_minor"] == 8899300
    local = ref.model_copy(update={"currency": "INR", "displayed_price_minor": 1234550})
    assert export_preview.comparison(local)["amount_minor"] == 1234600
    assert export_preview.comparison(local)["fx_date"] is None
    for basis in ("unknown", "per_room", "package_total"):
        with pytest.raises(ValueError):
            export_preview.comparison(ref.model_copy(update={"basis": basis}))
