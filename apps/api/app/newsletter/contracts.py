"""Newsletter subscription contract. Email never appears in logs or receipts."""

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StrictInt

Line = Annotated[str, Field(pattern=r"^[^\x00-\x1f\x7f]*$")]
Email = Annotated[str, Field(max_length=254, pattern=r"^[^@\s]{1,64}@[^@\s]+\.[^@\s]+$")]
Token = Annotated[str, Field(min_length=16, max_length=128, pattern=r"^[A-Za-z0-9_-]+$")]


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)


class NewsletterSubscribe(Contract):
    email: Email
    consent: Literal[True]
    website: Annotated[Line, Field(max_length=200)] = ""
    elapsed_ms: StrictInt = Field(ge=0, le=86_400_000)


class NewsletterUnsubscribe(Contract):
    token: Token


class NewsletterReceipt(Contract):
    status: Literal["subscribed", "already", "unsubscribed"]
    unsubscribe_token: str | None = None
    confirmation: Literal["unavailable"] = "unavailable"
