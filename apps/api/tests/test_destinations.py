"""GEO-01: destination content file, publication rules and read routes."""

from collections.abc import AsyncIterator, Iterator
from contextlib import asynccontextmanager
from typing import Any
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import ClauseElement

from app.catalog import importer as catalog_import
from app.destinations import importer, queries
from app.destinations.contracts import Card, CardPage
from app.destinations.models import Attraction, City, Country, Office
from app.destinations.rules import fold, visible
from app.flights.airports import AIRPORTS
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


def sql(clause: ClauseElement) -> str:
    return str(clause.compile(compile_kwargs={"literal_binds": True}))


def content(**changes: Any) -> dict[str, Any]:
    data: dict[str, Any] = importer.read().model_dump(mode="json")
    data.update(changes)
    return data


def test_content_is_unpublished_editorial_draft() -> None:
    data = importer.read()
    assert (data.source, data.status) == ("editorial", "review")
    assert len(data.countries) == 192 and len(data.continents) == 6
    assert {office.country for office in data.offices} == {"IN", "US", "GB", "SG", "KE"}
    assert data.office_confirmation is not None
    assert all(reference.kind == "open_data" for reference in data.references)
    codes = {country.iso2 for country in data.countries}
    assert "PK" not in codes and "KP" not in codes


def test_content_references_resolve() -> None:
    data = importer.read()
    samples = {photo.key for photo in catalog_import.read().photos}
    credited = {photo.key for photo in data.photos}
    assert not samples & credited, "A photo key is defined twice"
    photos = samples | credited
    places = {country.slug: {city.slug for city in country.cities} for country in data.countries}
    used: set[str] = set()
    codes: set[str] = set()
    for country in data.countries:
        used.update([country.photo] if country.photo else [], country.gallery)
        codes.update(airport.iata for airport in country.airports)
        for city in country.cities:
            used.update([city.photo] if city.photo else [], city.gallery)
            codes.update(airport.iata for airport in city.airports)
    assert used <= photos
    assert codes <= set(AIRPORTS), "Destination airports must be known to the flight search"
    for package in catalog_import.read().packages:
        assert package.country in places
        assert package.city is None or package.city in places[package.country]


SPOT = {"slug": "spot", "name": "Spot", "summary": "A place."}
INSECURE = "http://insecure.example"


def test_content_rejects_unsafe_or_inconsistent_data() -> None:
    data = content()
    country = data["countries"][0]
    city = country["cities"][0]
    for broken in (
        {**country, "slug": "region"},
        {**country, "currencies": ["rupee"]},
        {**country, "region": "east-asia", "continent": "europe"},
        {**country, "categories": ["nightlife"]},
        {**country, "visa": "Visa on arrival for everyone"},
        {**country, "cities": [city, city]},
        {**country, "cities": [{**city, "attractions": [{**SPOT, "official_url": INSECURE}]}]},
        {**country, "cities": [{**city, "opening_hours": "Always open"}]},
    ):
        with pytest.raises(ValidationError):
            importer.Content.model_validate(content(countries=[broken]))
    with pytest.raises(ValidationError):
        importer.Content.model_validate(content(status="published"))
    with pytest.raises(ValidationError):
        importer.Content.model_validate(content(office_confirmation=None))
    with pytest.raises(ValidationError):
        importer.Content.model_validate(content(offices=[{"country": "ZZ"}]))
    blocked = {**country, "iso2": "PK", "slug": "pakistan", "name": "Pakistan"}
    with pytest.raises(ValidationError):
        importer.Content.model_validate(content(countries=[blocked]))
    photo = data["photos"][0]
    for photos in (
        [photo, photo],
        [{**photo, "source": INSECURE}],
        [{key: value for key, value in photo.items() if key != "creator"}],
    ):
        with pytest.raises(ValidationError):
            importer.Content.model_validate(content(photos=photos))
    taken = {"iata": city["airports"][0]["iata"], "name": "Same code twice"}
    other = {**data["countries"][1], "airports": [taken]}
    with pytest.raises(ValidationError):
        importer.Content.model_validate(content(countries=[country, other]))


def test_search_text_is_folded() -> None:
    assert fold("Türkiye", "Turkey ") == "turkiye turkey"
    assert fold("Réunion") == "reunion"


@pytest.mark.parametrize("model", [Country, City, Attraction, Office])
def test_visibility(model: Any) -> None:
    table = model.__tablename__
    public = sql(visible(model, preview=False))
    assert f"{table}.status = 'published'" in public
    assert f"{table}.published_at <= now()" in public
    assert f"{table}.source != 'sample'" in public
    assert "review" not in public
    preview = sql(visible(model, preview=True))
    assert f"{table}.status = 'review'" in preview and "draft" not in preview


@pytest.mark.parametrize(
    "path",
    [
        "/api/v1/destinations/countries?limit=25",
        "/api/v1/destinations/countries?continent=Not%20A%20Slug",
        "/api/v1/destinations/countries?q=%3Cscript%3E",
        "/api/v1/destinations/countries?preview=1",
        "/api/v1/destinations/countries/Not_A_Slug",
        "/api/v1/destinations/countries/india?draft=1",
        "/api/v1/destinations/countries/india/cities?limit=49",
        "/api/v1/destinations/search?q=a",
        "/api/v1/destinations/search?q=" + "a" * 65,
        "/api/v1/destinations/featured?limit=13",
        "/api/v1/destinations/regions?redirect=https://unsafe.invalid",
        "/api/v1/offices?status=draft",
    ],
)
def test_rejects_invalid_queries(client: TestClient, path: str) -> None:
    with (
        patch.object(queries, "countries") as listing,
        patch.object(queries, "country") as detail,
        patch.object(queries, "search") as search,
    ):
        result = client.get(path)
    assert result.status_code == 422
    assert result.json()["code"] == "invalid_input"
    assert "unsafe" not in result.text and "script" not in result.text
    listing.assert_not_called()
    detail.assert_not_called()
    search.assert_not_called()


@pytest.mark.parametrize(
    ("path", "name"),
    [
        ("/api/v1/destinations/countries/atlantis", "country"),
        ("/api/v1/destinations/countries/atlantis/cities", "cities"),
        ("/api/v1/destinations/countries/india/cities/atlantis", "city"),
        ("/api/v1/destinations/countries/india/cities/delhi/attractions/atlantis", "attraction"),
        ("/api/v1/destinations/regions/atlantis", "region"),
    ],
)
def test_unknown_or_unpublished_is_not_found(client: TestClient, path: str, name: str) -> None:
    with patch.object(queries, name, AsyncMock(return_value=None)):
        result = client.get(path)
    assert result.status_code == 404
    assert result.json()["code"] == "not_found"
    assert "atlantis" not in result.text


CARD = Card(
    kind="country",
    slug="thailand",
    name="Thailand",
    path="/destinations/thailand",
    context="Southeast Asia",
    summary="Limestone coasts.",
    photo=None,
    categories=["beach"],
    review=True,
)


def test_country_filters_and_review_on_the_public_preview(client: TestClient) -> None:
    page = CardPage(items=[CARD], total=1, offset=0, limit=24)
    with patch.object(queries, "countries", AsyncMock(return_value=page)) as listing:
        result = client.get("/api/v1/destinations/countries?q=thai&category=beach&holidays=true")
        with patch.object(app.state.runtime.settings, "app_env", "production"):
            client.get("/api/v1/destinations/countries")
        with patch.object(app.state.runtime.settings, "app_env", "test"):
            client.get("/api/v1/destinations/countries")
    assert result.status_code == 200 and result.json()["items"][0]["review"] is True
    assert result.headers["cache-control"] == "no-store"
    query = listing.await_args_list[0].args[1]
    assert (query.q, query.category, query.holidays) == ("thai", "beach", True)
    assert [call.args[2] for call in listing.await_args_list] == [True, True, False]


def test_destination_reads_share_the_catalogue_limit(client: TestClient) -> None:
    limit = AsyncMock(return_value=5)
    with patch.object(app.state.runtime.redis, "eval", limit):
        result = client.get("/api/v1/offices")
    assert result.status_code == 429 and result.headers["retry-after"] == "5"
    key, quota = limit.await_args_list[0].args[2:4]
    assert key.startswith("read:catalog:") and quota == 240


def test_old_destination_routes_are_gone(client: TestClient) -> None:
    assert client.get("/api/v1/destinations/bali").status_code == 404
