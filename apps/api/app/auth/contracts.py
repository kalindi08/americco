from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, SecretStr

Email = Annotated[
    str, Field(min_length=6, max_length=254, pattern=r"^[^@\s]{1,64}@[^@\s]+\.[^@\s]+$")
]
Role = Literal["superadmin", "admin", "editor", "sales", "viewer"]


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, hide_input_in_errors=True)


class LoginRequest(Contract):
    email: Email
    password: SecretStr = Field(min_length=12, max_length=128)


class TotpRequest(Contract):
    code: Annotated[str, Field(pattern=r"^[0-9]{6}$")]


class SessionView(Contract):
    email: str
    role: Role
    mfa_enrolled: bool


class LoginResult(Contract):
    status: Literal["mfa", "enroll", "ready"]
    session: SessionView | None = None
    secret: str | None = None
    otpauth: str | None = None
