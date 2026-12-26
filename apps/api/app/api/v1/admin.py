"""Staff admin reads and catalogue review."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Path, Query

from app.admin import affiliations, destinations, enquiries, newsletter, packages
from app.admin.contracts import (
    AdminAffiliationPage,
    AdminAttractionDetail,
    AdminAttractionPage,
    AdminCityDetail,
    AdminCityPage,
    AdminCountryDetail,
    AdminCountryPage,
    AdminPackageDetail,
    AdminPackagePage,
    AttractionPatch,
    CityPatch,
    CountryPatch,
    CountryQuery,
    EnquiryPage,
    EnquiryReveal,
    EnquiryStatus,
    EnquirySummary,
    NewsletterPage,
    NewsletterReveal,
    PackagePatch,
    PackageQuery,
)
from app.auth.deps import require_roles
from app.auth.service import Actor
from app.core.http import Error
from app.core.runtime import Runtime, runtime
from app.db.base import SLUG

router = APIRouter(
    prefix="/api/v1/admin",
    tags=["Admin"],
    responses={code: {"model": Error} for code in (401, 403, 404, 422, 429, 500, 503)},
)
Editor = Annotated[Actor, Depends(require_roles("superadmin", "admin", "editor"))]
Sales = Annotated[Actor, Depends(require_roles("superadmin", "admin", "sales"))]
Viewer = Annotated[
    Actor, Depends(require_roles("superadmin", "admin", "editor", "sales", "viewer"))
]
Desk = Annotated[Actor, Depends(require_roles("superadmin", "admin", "editor", "sales"))]
Resources = Annotated[Runtime, Depends(runtime)]
SlugPath = Annotated[str, Path(pattern=SLUG, max_length=64)]


@router.get("/session")
async def admin_session(actor: Viewer) -> dict[str, str]:
    return {"email": actor.email, "role": actor.role}


@router.get("/packages")
async def admin_packages(
    actor: Editor, resources: Resources, query: Annotated[PackageQuery, Query()]
) -> AdminPackagePage:
    return await packages.list_packages(resources.staff, query)


@router.get("/packages/{slug}")
async def admin_package(actor: Editor, resources: Resources, slug: SlugPath) -> AdminPackageDetail:
    return await packages.get_package(resources.staff, slug)


@router.patch("/packages/{slug}")
async def admin_patch_package(
    actor: Editor, resources: Resources, slug: SlugPath, change: PackagePatch
) -> AdminPackageDetail:
    return await packages.patch_package(resources.staff, actor, slug, change)


@router.post("/packages/{slug}/publish")
async def admin_publish(actor: Editor, resources: Resources, slug: SlugPath) -> AdminPackageDetail:
    return await packages.set_published(resources.staff, actor, slug, True)


@router.post("/packages/{slug}/unpublish")
async def admin_unpublish(
    actor: Editor, resources: Resources, slug: SlugPath
) -> AdminPackageDetail:
    return await packages.set_published(resources.staff, actor, slug, False)


@router.get("/destinations")
async def admin_destinations(
    actor: Editor, resources: Resources, query: Annotated[CountryQuery, Query()]
) -> AdminCountryPage:
    return await destinations.list_countries(resources.staff, query)


@router.get("/destinations/{slug}")
async def admin_destination(
    actor: Editor, resources: Resources, slug: SlugPath
) -> AdminCountryDetail:
    return await destinations.get_country(resources.staff, slug)


@router.patch("/destinations/{slug}")
async def admin_patch_destination(
    actor: Editor, resources: Resources, slug: SlugPath, change: CountryPatch
) -> AdminCountryDetail:
    return await destinations.patch_country(resources.staff, actor, slug, change)


@router.post("/destinations/{slug}/publish")
async def admin_publish_destination(
    actor: Editor, resources: Resources, slug: SlugPath
) -> AdminCountryDetail:
    return await destinations.set_published(resources.staff, actor, slug, True)


@router.post("/destinations/{slug}/unpublish")
async def admin_unpublish_destination(
    actor: Editor, resources: Resources, slug: SlugPath
) -> AdminCountryDetail:
    return await destinations.set_published(resources.staff, actor, slug, False)


@router.get("/destinations/{slug}/cities")
async def admin_cities(actor: Editor, resources: Resources, slug: SlugPath) -> AdminCityPage:
    return await destinations.list_cities(resources.staff, slug)


@router.get("/destinations/{slug}/cities/{city}")
async def admin_city(
    actor: Editor, resources: Resources, slug: SlugPath, city: SlugPath
) -> AdminCityDetail:
    return await destinations.get_city(resources.staff, slug, city)


@router.patch("/destinations/{slug}/cities/{city}")
async def admin_patch_city(
    actor: Editor, resources: Resources, slug: SlugPath, city: SlugPath, change: CityPatch
) -> AdminCityDetail:
    return await destinations.patch_city(resources.staff, actor, slug, city, change)


@router.post("/destinations/{slug}/cities/{city}/publish")
async def admin_publish_city(
    actor: Editor, resources: Resources, slug: SlugPath, city: SlugPath
) -> AdminCityDetail:
    return await destinations.set_city_published(resources.staff, actor, slug, city, True)


@router.post("/destinations/{slug}/cities/{city}/unpublish")
async def admin_unpublish_city(
    actor: Editor, resources: Resources, slug: SlugPath, city: SlugPath
) -> AdminCityDetail:
    return await destinations.set_city_published(resources.staff, actor, slug, city, False)


@router.get("/destinations/{slug}/cities/{city}/attractions")
async def admin_attractions(
    actor: Editor, resources: Resources, slug: SlugPath, city: SlugPath
) -> AdminAttractionPage:
    return await destinations.list_attractions(resources.staff, slug, city)


@router.get("/destinations/{slug}/cities/{city}/attractions/{attraction}")
async def admin_attraction(
    actor: Editor,
    resources: Resources,
    slug: SlugPath,
    city: SlugPath,
    attraction: SlugPath,
) -> AdminAttractionDetail:
    return await destinations.get_attraction(resources.staff, slug, city, attraction)


@router.patch("/destinations/{slug}/cities/{city}/attractions/{attraction}")
async def admin_patch_attraction(
    actor: Editor,
    resources: Resources,
    slug: SlugPath,
    city: SlugPath,
    attraction: SlugPath,
    change: AttractionPatch,
) -> AdminAttractionDetail:
    return await destinations.patch_attraction(
        resources.staff, actor, slug, city, attraction, change
    )


@router.post("/destinations/{slug}/cities/{city}/attractions/{attraction}/publish")
async def admin_publish_attraction(
    actor: Editor,
    resources: Resources,
    slug: SlugPath,
    city: SlugPath,
    attraction: SlugPath,
) -> AdminAttractionDetail:
    return await destinations.set_attraction_published(
        resources.staff, actor, slug, city, attraction, True
    )


@router.post("/destinations/{slug}/cities/{city}/attractions/{attraction}/unpublish")
async def admin_unpublish_attraction(
    actor: Editor,
    resources: Resources,
    slug: SlugPath,
    city: SlugPath,
    attraction: SlugPath,
) -> AdminAttractionDetail:
    return await destinations.set_attraction_published(
        resources.staff, actor, slug, city, attraction, False
    )


@router.get("/enquiries")
async def admin_enquiries(actor: Desk, resources: Resources) -> EnquiryPage:
    return await enquiries.list_enquiries(resources.staff, resources.cipher)


@router.get("/enquiries/{enquiry_id}")
async def admin_enquiry(actor: Desk, resources: Resources, enquiry_id: UUID) -> EnquirySummary:
    return await enquiries.get_enquiry(resources.staff, resources.cipher, enquiry_id, reveal=False)


@router.post("/enquiries/{enquiry_id}/reveal")
async def admin_reveal_enquiry(
    actor: Sales, resources: Resources, enquiry_id: UUID
) -> EnquiryReveal:
    return await enquiries.reveal_enquiry(resources.staff, resources.cipher, actor, enquiry_id)


@router.patch("/enquiries/{enquiry_id}")
async def admin_enquiry_status(
    actor: Sales, resources: Resources, enquiry_id: UUID, change: EnquiryStatus
) -> EnquirySummary:
    return await enquiries.set_status(resources.staff, resources.cipher, actor, enquiry_id, change)


@router.get("/newsletter")
async def admin_newsletter(actor: Desk, resources: Resources) -> NewsletterPage:
    return await newsletter.list_subscribers(resources.staff, resources.cipher)


@router.get("/affiliations")
async def admin_affiliations(actor: Editor, resources: Resources) -> AdminAffiliationPage:
    return await affiliations.list_affiliations(resources.staff)


@router.post("/newsletter/{subscriber_id}/reveal")
async def admin_reveal_newsletter(
    actor: Sales, resources: Resources, subscriber_id: UUID
) -> NewsletterReveal:
    return await newsletter.reveal_subscriber(
        resources.staff, resources.cipher, actor, subscriber_id
    )
