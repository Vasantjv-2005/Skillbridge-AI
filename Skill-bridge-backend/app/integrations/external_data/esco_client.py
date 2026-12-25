"""
SkillBridge AI - ESCO REST API Client

Integrates with the official European Commission ESCO classification REST API:
    Base URL: https://ec.europa.eu/esco/api
    License: European Commission reuse notice (attribution required; CC BY 4.0 for data)
    Geography: European Union (26+ languages supported)
    Auth: None required for public read endpoints

Verified endpoints:
    GET /search?text=...&type=occupation|skill&language=en&limit=...&offset=...&selectedVersion=...
    GET /resource/occupation?uri=...&language=en&selectedVersion=...
    GET /resource/skill?uri=...&language=en&selectedVersion=...
"""

from __future__ import annotations

import logging
from typing import Any, Final

import httpx

from app.core.config import settings
from app.core.exceptions import ExternalServiceException, RateLimitExceededException

logger = logging.getLogger(__name__)

ESCO_LICENSE: Final[str] = "European Commission ESCO reuse policy (CC BY 4.0 / attribution required)"
ESCO_GEOGRAPHY: Final[str] = "European Union"


class ESCOClient:
    """Synchronous HTTP client for the official ESCO REST API."""

    def __init__(
        self,
        *,
        base_url: str | None = None,
        version: str | None = None,
        language: str = "en",
        timeout_seconds: float | None = None,
        http_client: httpx.Client | None = None,
    ) -> None:
        self.base_url = (base_url or settings.ESCO_API_BASE_URL).rstrip("/")
        self.version = version or settings.ESCO_DEFAULT_VERSION
        self.language = language
        self.timeout_seconds = float(
            timeout_seconds or settings.EXTERNAL_API_TIMEOUT_SECONDS
        )
        self._external_client = http_client

    def _get_json(self, path_or_url: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
        url = (
            path_or_url
            if path_or_url.startswith(("http://", "https://"))
            else f"{self.base_url}/{path_or_url.lstrip('/')}"
        )
        headers = {"Accept": "application/json", "User-Agent": "SkillBridgeAI/1.0"}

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
            logger.warning("ESCO API request timed out for url=%s", url)
            raise ExternalServiceException("ESCO API", "ESCO API request timed out.") from exc
        except httpx.RequestError as exc:
            logger.warning("ESCO API network error: %s", type(exc).__name__)
            raise ExternalServiceException("ESCO API", "Unable to reach ESCO API.") from exc

        if response.status_code == 429:
            raise RateLimitExceededException(
                "ESCO API rate limit exceeded. Please retry later."
            )
        if response.status_code >= 400:
            raise ExternalServiceException(
                "ESCO API",
                f"ESCO API returned HTTP {response.status_code}.",
            )

        try:
            data = response.json()
        except ValueError as exc:
            raise ExternalServiceException(
                "ESCO API",
                "ESCO API returned malformed JSON.",
            ) from exc

        if not isinstance(data, dict):
            raise ExternalServiceException(
                "ESCO API",
                "ESCO API returned an unexpected payload shape.",
            )
        return data

    def search(
        self,
        *,
        text: str,
        entity_type: str = "occupation",
        limit: int = 20,
        offset: int = 0,
    ) -> dict[str, Any]:
        """Search ESCO occupations or skills with explicit pagination."""
        if entity_type not in {"occupation", "skill", "concept"}:
            raise ValueError(f"Unsupported ESCO entity_type: {entity_type}")
        limit = max(1, min(100, int(limit)))
        offset = max(0, int(offset))

        raw = self._get_json(
            "/search",
            params={
                "text": text.strip(),
                "type": entity_type,
                "language": self.language,
                "limit": limit,
                "offset": offset,
                "selectedVersion": self.version,
            },
        )
        embedded = raw.get("_embedded")
        results = embedded.get("results", []) if isinstance(embedded, dict) else []
        if not isinstance(results, list):
            raise ExternalServiceException(
                "ESCO API",
                "Invalid '_embedded.results' field in ESCO response.",
            )

        total = raw.get("total", len(results))
        return {
            "source": "ESCO",
            "version": self.version,
            "geography": ESCO_GEOGRAPHY,
            "license": ESCO_LICENSE,
            "total": int(total) if isinstance(total, (int, float)) else len(results),
            "limit": limit,
            "offset": offset,
            "results": [item for item in results if isinstance(item, dict)],
        }

    def iter_search(
        self,
        *,
        text: str,
        entity_type: str = "occupation",
        page_size: int = 20,
        max_items: int = 100,
    ) -> list[dict[str, Any]]:
        """Fetch paginated ESCO search results up to max_items."""
        collected: list[dict[str, Any]] = []
        offset = 0
        while len(collected) < max_items:
            batch_limit = min(page_size, max_items - len(collected))
            page = self.search(
                text=text,
                entity_type=entity_type,
                limit=batch_limit,
                offset=offset,
            )
            results = page["results"]
            if not results:
                break
            collected.extend(results)
            offset += len(results)
            if offset >= page["total"]:
                break
        return collected[:max_items]

    def get_occupation_details(self, occupation_uri: str) -> dict[str, Any]:
        """Retrieve detailed ESCO occupation metadata including essential/optional skills."""
        if not occupation_uri or not isinstance(occupation_uri, str):
            raise ValueError("occupation_uri must be a non-empty string.")
        return self._get_json(
            "/resource/occupation",
            params={
                "uri": occupation_uri.strip(),
                "language": self.language,
                "selectedVersion": self.version,
            },
        )
