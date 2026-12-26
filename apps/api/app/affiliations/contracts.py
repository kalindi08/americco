from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

AffiliationType = Literal[
    "accreditation",
    "membership",
    "certification",
    "partnership",
    "exhibition",
    "review_profile",
]


class PublicAffiliation(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    slug: str
    organization_name: str
    logo_path: str
    alt_text: str
    affiliation_type: AffiliationType
    public_url: str | None = None


class PublicAffiliationPage(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    items: list[PublicAffiliation] = Field(default_factory=list)
