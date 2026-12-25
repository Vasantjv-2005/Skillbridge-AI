"""
SkillBridge AI - O*NET Web Services API v2.0 Client

Integrates with the official O*NET Web Services v2.0 JSON API:
    Base URL: https://api-v2.onetcenter.org
    Auth: `X-API-Key` HTTP header (required; configured via ONET_API_KEY)
    License: O*NET Content Model / Creative Commons Attribution 4.0 (CC BY 4.0)
    Geography: United States
    Format: JSON only, top-level `prev`/`next` pagination URLs

Verified endpoints:
    GET /online/search?keyword=...
    GET /online/occupations/{O*NET-SOC Code}/details
"""

from __future__ import annotations

import logging
from typing import Any, Final

import httpx

from app.core.config import settings
from app.core.exceptions import ExternalServiceException, RateLimitExceededException

logger = logging.getLogger(__name__)

ONET_LICENSE: Final[str] = "U.S. Department of Labor O*NET (CC BY 4.0; attribution required)"
ONET_GEOGRAPHY: Final[str] = "United States"
ONET_API_VERSION: Final[str] = "v2.0"


class ONetClient:
    """Synchronous HTTP client for O*NET Web Services API v2.0."""

    def __init__(
        self,
        *,
        base_url: str | None = None,
        api_key: str | None = None,
        timeout_seconds: float | None = None,
        http_client: httpx.Client | None = None,
    ) -> None:
        self.base_url = (base_url or settings.ONET_API_BASE_URL).rstrip("/")
        if api_key is not None:
            self._api_key: str | None = api_key.strip() or None
        elif settings.ONET_API_KEY is not None:
            self._api_key = settings.ONET_API_KEY.get_secret_value().strip() or None
        else:
            self._api_key = None

        self.timeout_seconds = float(
            timeout_seconds or settings.EXTERNAL_API_TIMEOUT_SECONDS
        )
        self._external_client = http_client

    @property
    def is_configured(self) -> bool:
        """Return True when an O*NET API key is available."""
        return bool(self._api_key)

    def _require_key(self) -> str:
        if not self._api_key:
            raise ExternalServiceException(
                "O*NET API",
                "ONET_API_KEY is not configured. Register for a v2.0 key at services.onetcenter.org.",
            )
        return self._api_key

    def _get_json(self, path_or_url: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
        api_key = self._require_key()
        url = (
            path_or_url
            if path_or_url.startswith(("http://", "https://"))
            else f"{self.base_url}/{path_or_url.lstrip('/')}"
        )
        headers = {
            "Accept": "application/json",
            "X-API-Key": api_key,
            "User-Agent": "SkillBridgeAI/1.0",
        }

        try:
            if self._external_client is not None:
                response = self._external_client.get(
                    url,
                    params=params,
                    headers=headers,
                    timeout=self.timeout_seconds,
                )
            else:
                with httpx.Client(timeout=self.timeout_seconds) as client:
                    response = client.get(url, params=params, headers=headers)
        except httpx.TimeoutException as exc:
            logger.warning("O*NET API request timed out.")
            raise ExternalServiceException("O*NET API", "O*NET API request timed out.") from exc
        except httpx.RequestError as exc:
            logger.warning("O*NET API network error: %s", type(exc).__name__)
            raise ExternalServiceException("O*NET API", "Unable to reach O*NET API.") from exc

        if response.status_code == 429:
            raise RateLimitExceededException(
                "O*NET API rate limit exceeded. Please retry later."
            )
        if response.status_code in {401, 403}:
            raise ExternalServiceException(
                "O*NET API",
                "O*NET API authentication failed. Verify ONET_API_KEY.",
            )
        if response.status_code >= 400:
            raise ExternalServiceException(
                "O*NET API",
                f"O*NET API returned HTTP {response.status_code}.",
            )

        try:
            data = response.json()
        except ValueError as exc:
            raise ExternalServiceException(
                "O*NET API",
                "O*NET API returned malformed JSON.",
            ) from exc

        if not isinstance(data, dict):
            raise ExternalServiceException(
                "O*NET API",
                "O*NET API returned an unexpected payload shape.",
            )
        return data

    def search_occupations(self, *, keyword: str, max_items: int = 20) -> list[dict[str, Any]]:
        """Search O*NET occupations following top-level `next` pagination URLs."""
        collected: list[dict[str, Any]] = []
        url_or_path = "/online/search"
        params: dict[str, Any] | None = {"keyword": keyword.strip()}

        while len(collected) < max_items:
            payload = self._get_json(url_or_path, params=params)
            items = payload.get("occupation", [])
            if not isinstance(items, list):
                raise ExternalServiceException(
                    "O*NET API",
                    "Invalid 'occupation' list in O*NET search response.",
                )
            if not items:
                break
            collected.extend(item for item in items if isinstance(item, dict))

            next_url = payload.get("next")
            if not next_url or not isinstance(next_url, str):
                break
            url_or_path = next_url
            params = None

        return collected[:max_items]

    def get_occupation_details(self, soc_code: str) -> dict[str, Any]:
        """Fetch O*NET occupation details (including skills when provided by API)."""
        clean_code = soc_code.strip()
        if not clean_code:
            raise ValueError("O*NET SOC code must be a non-empty string.")
        return self._get_json(f"/online/occupations/{clean_code}/details")
