
"""
SkillBridge AI - Application Configuration

Centralized, validated application settings.

Configuration is loaded from environment variables and, during local
development, from the .env file in the backend project root.
"""

from functools import lru_cache
from typing import Literal

from pydantic import AliasChoices, Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Validated application settings."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
        validate_default=True,
        env_ignore_empty=True,
    )

    # ------------------------------------------------------------------
    # Application
    # ------------------------------------------------------------------

    APP_NAME: str = Field(
        default="SkillBridge AI",
        min_length=2,
        max_length=100,
    )
    APP_VERSION: str = "1.0.0"
    APP_ENV: Literal[
        "development",
        "testing",
        "staging",
        "production",
    ] = "development"
    DEBUG: bool = False

    HOST: str = "127.0.0.1"
    PORT: int = Field(default=8000, ge=1, le=65535)

    API_V1_PREFIX: str = "/api/v1"
    ENABLE_API_DOCS: bool = True

    # ------------------------------------------------------------------
    # Database
    # ------------------------------------------------------------------

    MONGODB_URI: SecretStr
    MONGODB_DB_NAME: str = Field(
        default="skillbridge_ai",
        min_length=1,
        max_length=100,
        validation_alias=AliasChoices("MONGODB_DB_NAME", "MONGODB_DATABASE"),
    )
    MONGODB_SERVER_SELECTION_TIMEOUT_MS: int = Field(
        default=5000,
        ge=1000,
        le=60000,
    )
    MONGODB_CONNECT_TIMEOUT_MS: int = Field(
        default=10000,
        ge=1000,
        le=60000,
    )
    MONGODB_MAX_POOL_SIZE: int = Field(
        default=50,
        ge=1,
        le=500,
    )
    MONGODB_MIN_POOL_SIZE: int = Field(
        default=5,
        ge=0,
        le=100,
    )

    # ------------------------------------------------------------------
    # Authentication and security
    # ------------------------------------------------------------------

    JWT_SECRET_KEY: SecretStr
    JWT_ALGORITHM: Literal["HS256"] = "HS256"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        default=30,
        ge=1,
        le=1440,
    )
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(
        default=7,
        ge=1,
        le=90,
    )

    PASSWORD_MIN_LENGTH: int = Field(
        default=12,
        ge=8,
        le=128,
    )

    # ------------------------------------------------------------------
    # CORS and trusted hosts
    # ------------------------------------------------------------------

    CORS_ORIGINS: list[str] = Field(default_factory=list)
    CORS_ALLOW_CREDENTIALS: bool = True
    CORS_ALLOWED_METHODS: list[str] = Field(
        default_factory=lambda: ["GET", "POST", "PUT", "PATCH", "DELETE"]
    )
    CORS_ALLOWED_HEADERS: list[str] = Field(
        default_factory=lambda: ["Authorization", "Content-Type"]
    )

    TRUSTED_HOSTS: list[str] = Field(
        default_factory=lambda: ["localhost", "127.0.0.1"]
    )

    # ------------------------------------------------------------------
    # Resume uploads
    # ------------------------------------------------------------------

    MAX_UPLOAD_SIZE_BYTES: int = Field(
        default=10 * 1024 * 1024,
        ge=1024,
        le=50 * 1024 * 1024,
    )
    ALLOWED_RESUME_EXTENSIONS: list[str] = Field(
        default_factory=lambda: [".pdf", ".docx"]
    )

    # ------------------------------------------------------------------
    # Logging
    # ------------------------------------------------------------------

    LOG_LEVEL: Literal[
        "DEBUG",
        "INFO",
        "WARNING",
        "ERROR",
        "CRITICAL",
    ] = "INFO"

    # ------------------------------------------------------------------
    # AI and external integrations
    # ------------------------------------------------------------------

    GEMINI_API_KEY: SecretStr | None = None
    AI_REQUEST_TIMEOUT_SECONDS: int = Field(
        default=30,
        ge=1,
        le=180,
    )
    ESCO_API_BASE_URL: str = "https://ec.europa.eu/esco/api"
    ESCO_DEFAULT_VERSION: str = "v1.2.1"
    ONET_API_BASE_URL: str = "https://api-v2.onetcenter.org"
    ONET_API_KEY: SecretStr | None = None
    EXTERNAL_API_TIMEOUT_SECONDS: int = Field(
        default=20,
        ge=2,
        le=120,
    )

    # ------------------------------------------------------------------
    # Application validation
    # ------------------------------------------------------------------

    @field_validator("API_V1_PREFIX")
    @classmethod
    def validate_api_prefix(cls, value: str) -> str:
        value = value.strip()

        if not value.startswith("/"):
            raise ValueError("API_V1_PREFIX must start with '/'.")

        if value != "/" and value.endswith("/"):
            value = value.rstrip("/")

        return value

    @field_validator("MONGODB_URI", mode="before")
    @classmethod
    def validate_mongodb_uri(cls, value: object) -> object:
        if not isinstance(value, str):
            raise ValueError("MONGODB_URI must be a string.")

        value = value.strip()

        if not value.startswith(("mongodb://", "mongodb+srv://")):
            raise ValueError(
                "MONGODB_URI must use mongodb:// or mongodb+srv://."
            )

        return value

    @field_validator("JWT_SECRET_KEY")
    @classmethod
    def validate_jwt_secret(cls, value: SecretStr) -> SecretStr:
        secret = value.get_secret_value()

        if len(secret) < 32:
            raise ValueError(
                "JWT_SECRET_KEY must contain at least 32 characters."
            )

        return value

    @field_validator("CORS_ORIGINS", "TRUSTED_HOSTS", mode="before")
    @classmethod
    def parse_string_lists(cls, values: object) -> object:
        if isinstance(values, str):
            stripped = values.strip()
            if not stripped:
                return []
            if not stripped.startswith("["):
                return [item.strip() for item in stripped.split(",") if item.strip()]
        return values

    @field_validator("CORS_ORIGINS", "TRUSTED_HOSTS")
    @classmethod
    def clean_string_lists(cls, values: list[str]) -> list[str]:
        cleaned = [item.strip() for item in values if item.strip()]
        return list(dict.fromkeys(cleaned))

    @field_validator("ALLOWED_RESUME_EXTENSIONS")
    @classmethod
    def normalize_resume_extensions(
        cls,
        values: list[str],
    ) -> list[str]:
        normalized = []

        for extension in values:
            extension = extension.strip().lower()

            if not extension.startswith("."):
                extension = f".{extension}"

            if extension not in {".pdf", ".docx"}:
                raise ValueError(
                    f"Unsupported resume extension: {extension}"
                )

            normalized.append(extension)

        return list(dict.fromkeys(normalized))

    @model_validator(mode="after")
    def validate_application_settings(self) -> "Settings":
        if self.MONGODB_MIN_POOL_SIZE > self.MONGODB_MAX_POOL_SIZE:
            raise ValueError(
                "MONGODB_MIN_POOL_SIZE cannot exceed "
                "MONGODB_MAX_POOL_SIZE."
            )

        if self.APP_ENV == "production":
            if self.DEBUG:
                raise ValueError(
                    "DEBUG must be False in production."
                )

            if self.ENABLE_API_DOCS:
                raise ValueError(
                    "ENABLE_API_DOCS must be False in production."
                )

            if "*" in self.CORS_ORIGINS:
                raise ValueError(
                    "Wildcard CORS origins are not allowed in production."
                )

            if "*" in self.TRUSTED_HOSTS:
                raise ValueError(
                    "Wildcard trusted hosts are not allowed in production."
                )

        if (
            self.CORS_ALLOW_CREDENTIALS
            and "*" in self.CORS_ORIGINS
        ):
            raise ValueError(
                "Wildcard CORS origins cannot be used with credentials."
            )

        return self

    # ------------------------------------------------------------------
    # Convenience properties
    # ------------------------------------------------------------------

    @property
    def is_development(self) -> bool:
        return self.APP_ENV == "development"

    @property
    def is_testing(self) -> bool:
        return self.APP_ENV == "testing"

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"

    @property
    def access_token_expiry_seconds(self) -> int:
        return self.ACCESS_TOKEN_EXPIRE_MINUTES * 60

    @property
    def refresh_token_expiry_seconds(self) -> int:
        return self.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """
    Return the cached application settings instance.

    Settings are loaded and validated on first access.
    Clear the cache in tests when environment variables change.
    """
    return Settings()


# Application-wide settings instance.
settings = get_settings()
