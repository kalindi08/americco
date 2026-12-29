from typing import Annotated, Literal, Self

from pydantic import Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL

Password = Annotated[SecretStr, Field(min_length=32)]


class DatabaseSettings(BaseSettings):
    model_config = SettingsConfigDict(hide_input_in_errors=True, extra="forbid")
    app_env: Literal["development", "test", "production"]
    db_host: Literal["postgres", "127.0.0.1"] = "postgres"
    db_user: Literal["americco_reader", "americco_migrator", "americco_seed"] = "americco_reader"
    db_password: Password

    @property
    def url(self) -> URL:
        return URL.create(
            "postgresql+asyncpg",
            username=self.db_user,
            password=self.db_password.get_secret_value(),
            host=self.db_host,
            database="americco",
        )


class Settings(DatabaseSettings):
    redis_host: Literal["redis", "127.0.0.1"] = "redis"
    redis_password: Password
    rate_key: Password
    intake_password: Password
    staff_password: Password
    enquiry_key: Password
    fastmytrip_mode: Literal["disabled", "development_mock"] = "disabled"
    sample_flights: bool = False
    # The public release opts into intake explicitly.
    enquiries: Literal["disabled", "enabled"] = "disabled"

    @property
    def intake_url(self) -> URL:
        """Insert-only role for enquiries. It cannot read them back."""
        return self.url.set(
            username="americco_intake", password=self.intake_password.get_secret_value()
        )

    @property
    def staff_url(self) -> URL:
        """Staff role for authentication, CMS writes and enquiry review."""
        return self.url.set(
            username="americco_staff", password=self.staff_password.get_secret_value()
        )

    @property
    def enquiry_key_bytes(self) -> bytes:
        return bytes.fromhex(self.enquiry_key.get_secret_value())

    @property
    def preview_catalog(self) -> bool:
        """Show review rows and labelled samples on the public preview, including production."""
        return self.app_env in ("development", "production")

    @property
    def preview_flights(self) -> bool:
        """Labelled sample flight search. Test stays disabled unless a case enables it."""
        if self.app_env == "production":
            return self.sample_flights
        return self.app_env == "development" and self.fastmytrip_mode == "development_mock"

    @model_validator(mode="after")
    def restrict_runtime(self) -> Self:
        if self.db_user != "americco_reader":
            raise ValueError("API requires a read-only role")
        if self.fastmytrip_mode == "development_mock" and self.app_env != "development":
            raise ValueError("Partner mock requires local development")
        try:
            key = self.enquiry_key_bytes
        except ValueError:
            key = b""
        if len(key) != 32:
            raise ValueError("Enquiry key must be 64 hexadecimal characters")
        return self
