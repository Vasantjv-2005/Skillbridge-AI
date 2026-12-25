"""Unit tests for ESCO and O*NET clients and idempotent data import manager."""

from __future__ import annotations

import httpx
import pytest

from app.core.exceptions import ExternalServiceException, RateLimitExceededException
from app.integrations.external_data.data_source_manager import DataSourceManager
from app.integrations.external_data.esco_client import ESCOClient
from app.integrations.external_data.onet_client import ONetClient
from tests.conftest import InMemoryDatabase


def _mock_client(handler) -> httpx.Client:
    return httpx.Client(transport=httpx.MockTransport(handler))


@pytest.mark.unit
def test_esco_search_pagination_and_import_idempotency(fake_db: InMemoryDatabase) -> None:
    calls: list[dict[str, str]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(dict(request.url.params))
        offset = int(request.url.params.get("offset", "0"))
        if offset == 0:
            return httpx.Response(
                200,
                json={
                    "total": 2,
                    "_embedded": {
                        "results": [
                            {
                                "uri": "http://data.europa.eu/esco/occupation/1",
                                "title": "Python Engineer",
                                "code": "2512.1",
                            }
                        ]
                    },
                },
            )
        return httpx.Response(
            200,
            json={
                "total": 2,
                "_embedded": {
                    "results": [
                        {
                            "uri": "http://data.europa.eu/esco/occupation/2",
                            "title": "Data Specialist",
                            "code": "2511.2",
                        }
                    ]
                },
            },
        )

    esco = ESCOClient(http_client=_mock_client(handler), version="v1.2.1")
    manager = DataSourceManager(fake_db, esco_client=esco)

    first = manager.import_esco_occupations(query="python", max_items=5)
    assert first["fetched"] == 2
    assert first["careers_created"] == 2
    assert len(calls) == 2

    # Second run must not create duplicate careers.
    second = manager.import_esco_occupations(query="python", max_items=5)
    assert second["careers_created"] == 0
    assert second["careers_existing"] == 2


@pytest.mark.unit
def test_esco_error_handling_timeout_malformed_and_rate_limit() -> None:
    def timeout_handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout("timed out")

    with pytest.raises(ExternalServiceException):
        ESCOClient(http_client=_mock_client(timeout_handler)).search(text="python")

    def rate_limit_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(429, json={"error": "too many requests"})

    with pytest.raises(RateLimitExceededException):
        ESCOClient(http_client=_mock_client(rate_limit_handler)).search(text="python")

    def malformed_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, content=b"not-json")

    with pytest.raises(ExternalServiceException):
        ESCOClient(http_client=_mock_client(malformed_handler)).search(text="python")


@pytest.mark.unit
def test_onet_v2_pagination_auth_and_missing_key(fake_db: InMemoryDatabase) -> None:
    unconfigured = ONetClient(api_key="")
    assert unconfigured.is_configured is False
    with pytest.raises(ExternalServiceException):
        unconfigured.search_occupations(keyword="software")

    seen_headers: list[str | None] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen_headers.append(request.headers.get("X-API-Key"))
        if str(request.url).endswith("page2"):
            return httpx.Response(
                200,
                json={
                    "occupation": [
                        {"code": "15-1251.00", "title": "Computer Programmers"}
                    ],
                    "next": None,
                },
            )
        return httpx.Response(
            200,
            json={
                "occupation": [
                    {"code": "15-1252.00", "title": "Software Developers"}
                ],
                "next": "https://api-v2.onetcenter.org/online/search?keyword=software&page2",
            },
        )

    onet = ONetClient(api_key="test-onet-key", http_client=_mock_client(handler))
    manager = DataSourceManager(fake_db, onet_client=onet)

    summary = manager.import_onet_occupations(keyword="software", max_items=5)
    assert summary["fetched"] == 2
    assert summary["careers_created"] == 2
    assert seen_headers == ["test-onet-key", "test-onet-key"]

    def unauthorized_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(401, json={"error": "unauthorized"})

    with pytest.raises(ExternalServiceException):
        ONetClient(api_key="bad-key", http_client=_mock_client(unauthorized_handler)).search_occupations(
            keyword="software"
        )
