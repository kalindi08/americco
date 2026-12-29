"""INF-02. Only run via the checks service against the local Compose project."""

import asyncio
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from httpx2 import AsyncClient
from sqlalchemy import select, text

from app.admin.contracts import PackageQuery
from app.admin.packages import get_package, list_packages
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


@pytest.mark.integration
def test_catalog_stack() -> None:
    asyncio.run(check_catalog())


async def check_catalog() -> None:
    async with AsyncClient(base_url="http://api:8000", trust_env=False, timeout=5) as client:
        listing = (await client.get("/api/v1/packages")).json()
        slugs = [item["slug"] for item in listing["items"]]
        assert listing["total"] == 6 and slugs[0] == "island-days-in-krabi"
        assert "forts-of-rajasthan-draft" not in slugs
        assert all(item["source"] == "sample" and not item["price"] for item in listing["items"])
        assert all(item["photos"] and "inclusions" in item for item in listing["items"])
        assert all(item["featured"] and item["categories"] for item in listing["items"])
        india = await client.get("/api/v1/packages", params={"category": "india"})
        assert [item["slug"] for item in india.json()["items"]] == ["rajasthan-in-colour"]
        israel = await client.get("/api/v1/packages", params={"category": "israel"})
        assert israel.json()["total"] == 0
        featured = await client.get("/api/v1/packages", params={"featured": "true", "limit": 24})
        assert featured.json()["total"] == 6
        search = await client.get("/api/v1/packages", params={"q": "Bali"})
        assert [item["slug"] for item in search.json()["items"]] == ["temples-and-terraces-of-bali"]
        draft = await client.get("/api/v1/packages/forts-of-rajasthan-draft")
        assert draft.status_code == 404
        culture = await client.get("/api/v1/packages", params={"style": "culture", "max_days": 6})
        assert [item["slug"] for item in culture.json()["items"]] == [
            "temples-and-terraces-of-bali",
            "the-valleys-of-cappadocia",
        ]
        bali = (await client.get("/api/v1/packages/temples-and-terraces-of-bali")).json()
        assert [stop["day"] for stop in bali["itinerary"]] == [1, 2, 3, 4, 5, 6]
        research = await client.get("/api/v1/packages/jerusalem-old-city-draft")
        assert research.status_code == 404
        mumbai = await client.get("/api/v1/packages/mumbai-coast-draft")
        assert mumbai.status_code == 404
        for slug in ("ranthambore-safari-draft", "tiberias-kinneret-draft", "italy-venice-draft"):
            assert (await client.get(f"/api/v1/packages/{slug}")).status_code == 404
        assert (await client.get("/api/v1/admin/packages")).status_code == 401
        assert (await client.get("/api/v1/admin/destinations")).status_code == 401
        assert (await client.get("/api/v1/admin/destinations/indonesia/cities")).status_code == 401
        assert [photo["key"] for photo in bali["photos"]] == ["temple", "bali"]
        assert bali["destination"] == {
            "name": "Bali",
            "country": "Indonesia",
            "path": "/destinations/indonesia/bali",
        }
        dubai = await client.get("/api/v1/packages", params={"country": "united-arab-emirates"})
        assert [item["slug"] for item in dubai.json()["items"]] == ["dubai-creek-to-coast"]
    async with lifespan(app):
        runtime: Runtime = app.state.runtime
        async with runtime.engine.connect() as conn:
            for table in ("destinations", "packages", "media_assets", "package_media"):
                writable = await conn.scalar(
                    text("SELECT has_table_privilege(current_user, :t, 'INSERT,UPDATE,DELETE')"),
                    {"t": table},
                )
                assert writable is False
            creator = await conn.scalar(
                text("SELECT creator FROM media_assets WHERE storage_key = 'bali'")
            )
            assert creator
            urls = await conn.scalar(
                text(
                    "SELECT cardinality(source_urls) FROM packages "
                    "WHERE slug = 'holy-land-pilgrimage-draft'"
                )
            )
            assert urls == 4
            for table in (
                "staff_users",
                "staff_sessions",
                "audit_events",
                "package_price_observations",
            ):
                readable = await conn.scalar(
                    text("SELECT has_table_privilege(current_user, :t, 'SELECT')"),
                    {"t": table},
                )
                assert readable is False
        drafts = await list_packages(runtime.staff, PackageQuery(status="draft"))
        research_rows = [row for row in drafts.items if row.source == "research"]
        assert len(research_rows) >= 200 and all(row.categories for row in research_rows)
        safari = await get_package(runtime.staff, "ranthambore-safari-draft")
        assert safari.status == "draft" and len(safari.photos) == 4
        assert safari.market_observations and not safari.market_min_minor
        assert safari.duration_days == len(safari.itinerary)
        golden = await get_package(runtime.staff, "golden-triangle-draft")
        assert golden.status == "draft"
        assert golden.market_observations
        assert golden.market_observations[0]["currency"] == "INR"
        jerusalem = await get_package(runtime.staff, "jerusalem-old-city-draft")
        assert jerusalem.status == "draft"
        assert jerusalem.duration_days == len(jerusalem.itinerary)


@pytest.mark.integration
def test_destination_stack() -> None:
    asyncio.run(check_destinations())


async def check_destinations() -> None:
    root = "/api/v1/destinations"
    async with AsyncClient(base_url="http://api:8000", trust_env=False, timeout=5) as client:
        listing = (await client.get(f"{root}/countries", params={"limit": 24})).json()
        assert listing["total"] == 192 and all(item["review"] for item in listing["items"])
        holidays = await client.get(f"{root}/countries", params={"holidays": True})
        assert {item["slug"] for item in holidays.json()["items"]} == {
            "india",
            "indonesia",
            "switzerland",
            "thailand",
            "turkiye",
            "united-arab-emirates",
        }
        beach = (await client.get(f"{root}/countries", params={"category": "beach"})).json()
        assert "maldives" in {item["slug"] for item in beach["items"]}
        found = (await client.get(f"{root}/search", params={"q": "turkey"})).json()
        assert found["items"][0]["path"] == "/destinations/turkiye"
        bali = (await client.get(f"{root}/search", params={"q": "bali"})).json()["items"][0]
        assert (bali["kind"], bali["context"]) == ("city", "Indonesia")
        regions = (await client.get(f"{root}/regions")).json()
        asia = next(group for group in regions if group["slug"] == "asia")
        assert asia["count"] > 0 and asia["regions"]
        featured = (await client.get(f"{root}/featured")).json()
        assert 0 < len(featured) <= 12
        india = (await client.get(f"{root}/countries/india")).json()
        assert india["review"] and india["published_at"] is None
        assert any(port["iata"] == "DEL" and port["flights"] for port in india["airports"])
        assert {source["kind"] for source in india["sources"]} == {"open_data"}
        assert [office["operator"] for office in india["offices"]] == ["FastMyTrip"]
        city = (await client.get(f"{root}/countries/indonesia/cities/bali")).json()
        assert [item["slug"] for item in city["packages"]] == ["temples-and-terraces-of-bali"]
        assert city["photo"]["key"] == "bali" and city["country"]["name"] == "Indonesia"
        spot = await client.get(
            f"{root}/countries/cambodia/cities/siem-reap/attractions/angkor-wat"
        )
        assert spot.status_code == 200 and spot.json()["visitor"] is None
        offices = (await client.get("/api/v1/offices")).json()
        assert {office["iso2"] for office in offices} == {"IN", "US", "GB", "SG", "KE"}
        assert not any(office["address"] or office["phone"] for office in offices)
    async with lifespan(app):
        runtime: Runtime = app.state.runtime
        async with runtime.engine.connect() as conn:
            for table in ("countries", "cities", "regional_offices", "content_sources"):
                writable = await conn.scalar(
                    text("SELECT has_table_privilege(current_user, :t, 'INSERT,UPDATE,DELETE')"),
                    {"t": table},
                )
                assert writable is False


@pytest.mark.integration
def test_enquiry_stack() -> None:
    asyncio.run(check_enquiry())


async def check_enquiry() -> None:
    day = (datetime.now(UTC).date() + timedelta(days=7)).isoformat()
    payload = {
        "trip": {
            "kind": "bus",
            "origin": "jaipur",
            "destination": "udaipur",
            "travel_date": day,
            "seats": 1,
        },
        "name": "Stack Test",
        "email": "stack@example.test",
        "contact_by": "email",
        "consent": True,
        "elapsed_ms": 5000,
    }
    async with AsyncClient(base_url="http://api:8000", trust_env=False, timeout=5) as client:
        result = await client.post("/api/v1/enquiries", json=payload)
        body = result.json()
        assert result.status_code == 202 and body["status"] == "received"
        assert isinstance(body.get("reference"), str) and len(body["reference"]) == 36
        assert "Stack" not in result.text and "example.test" not in result.text
        keyed = payload | {"idempotency_key": "33333333-3333-4333-8333-333333333333"}
        first = await client.post("/api/v1/enquiries", json=keyed)
        second = await client.post("/api/v1/enquiries", json=keyed)
        assert first.json()["reference"] == second.json()["reference"] == keyed["idempotency_key"]
    privilege = "SELECT has_table_privilege(current_user, 'enquiries', :p)"
    async with lifespan(app):
        runtime: Runtime = app.state.runtime
        async with runtime.engine.connect() as conn:
            for right in ("SELECT", "INSERT", "UPDATE", "DELETE"):
                assert await conn.scalar(text(privilege), {"p": right}) is False
        async with runtime.intake.connect() as conn:
            assert await conn.scalar(text(privilege), {"p": "INSERT"}) is True
            for right in ("SELECT", "UPDATE", "DELETE"):
                assert await conn.scalar(text(privilege), {"p": right}) is False
            for table in ("services", "packages"):
                writable = await conn.scalar(
                    text("SELECT has_table_privilege(current_user, :t, 'SELECT,INSERT')"),
                    {"t": table},
                )
                assert writable is False


@pytest.mark.integration
def test_flight_preview_stack() -> None:
    asyncio.run(check_flight_preview())


async def check_flight_preview() -> None:
    async with AsyncClient(base_url="http://api:8000", trust_env=False, timeout=5) as client:
        flags = (await client.get("/api/v1/flights/capabilities")).json()
        assert not flags["live_inventory"] and not flags["handoff"]
        airports = await client.get("/api/v1/airports/search", params={"q": "Nagpur"})
        result = await client.post(
            "/api/v1/flights/preview",
            json={
                "origin": "NAG",
                "destination": "SGN",
                "journey": "one_way",
                "departure_date": (datetime.now(UTC).date() + timedelta(days=7)).isoformat(),
                "passengers": {"adults": 1, "children": 0, "infants": 0},
                "cabin": "economy",
                "direct_only": False,
            },
        )
        assert result.headers["cache-control"] == "no-store"
        assert result.headers["x-request-id"] != airports.headers["x-request-id"]
        if flags["source"] == "disabled":
            assert airports.status_code == result.status_code == 403
        else:
            assert airports.json()["items"][0]["code"] == "NAG"
            assert result.json()["offer"]["price_status"] == "synthetic"
            assert result.json()["offer"]["outbound"]["connections"] == ["DEL"]
