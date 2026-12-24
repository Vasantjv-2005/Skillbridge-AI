
"""
SkillBridge AI - ASGI Middleware

Provides request correlation, response security headers, request timing,
and structured request logging.

Uses pure ASGI middleware to preserve asynchronous context propagation.
"""

import re
import time
import uuid
from collections.abc import Awaitable, Callable
from typing import Any

from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.logging import (
    clear_request_id,
    get_logger,
    set_request_id,
)

logger = get_logger("skillbridge.middleware")

ASGIReceive = Callable[[], Awaitable[Message]]
ASGISend = Callable[[Message], Awaitable[None]]

REQUEST_ID_PATTERN = re.compile(r"^[a-zA-Z0-9._-]{1,64}$")

SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": (
        "camera=(), microphone=(), geolocation=()"
    ),
}


class RequestContextMiddleware:
    """Pure ASGI middleware for HTTP request context and security."""

    def __init__(
        self,
        app: ASGIApp,
        *,
        enable_security_headers: bool = True,
        enable_timing_header: bool = True,
    ) -> None:
        self.app = app
        self.enable_security_headers = enable_security_headers
        self.enable_timing_header = enable_timing_header

        from app.core.config import settings

        self.is_production = settings.is_production

    @staticmethod
    def _add_or_replace_header(
        headers: list[tuple[bytes, bytes]],
        name: str,
        value: str,
    ) -> list[tuple[bytes, bytes]]:
        """Add or replace a response header case-insensitively."""

        encoded_name = name.lower().encode("ascii")
        encoded_value = value.encode("ascii")

        headers = [
            (key, existing_value)
            for key, existing_value in headers
            if key.lower() != encoded_name
        ]

        headers.append((encoded_name, encoded_value))
        return headers

    @staticmethod
    def _get_request_id(scope: Scope) -> str:
        """Accept a valid request ID or generate a UUID."""

        for name, value in scope.get("headers", []):
            if name.lower() != b"x-request-id":
                continue

            try:
                candidate = value.decode("ascii").strip()
            except UnicodeDecodeError:
                break

            if REQUEST_ID_PATTERN.fullmatch(candidate):
                return candidate

            break

        return str(uuid.uuid4())

    async def __call__(
        self,
        scope: Scope,
        receive: Receive,
        send: Send,
    ) -> None:
        """Process an ASGI request."""

        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        request_id = self._get_request_id(scope)
        start_time = time.perf_counter()

        method = scope.get("method", "UNKNOWN")
        path = scope.get("path", "/")

        scope.setdefault("state", {})["request_id"] = request_id

        request_token = set_request_id(request_id)
        response_status: int | None = None

        async def send_with_context(message: Message) -> None:
            """Attach request and security headers to HTTP responses."""

            nonlocal response_status

            if message["type"] == "http.response.start":
                response_status = message["status"]
                headers = list(message.get("headers", []))

                headers = self._add_or_replace_header(
                    headers,
                    "X-Request-ID",
                    request_id,
                )

                if self.enable_timing_header:
                    elapsed_ms = (
                        time.perf_counter() - start_time
                    ) * 1000

                    headers = self._add_or_replace_header(
                        headers,
                        "X-Process-Time",
                        f"{elapsed_ms:.3f}ms",
                    )

                if self.enable_security_headers:
                    for name, value in SECURITY_HEADERS.items():
                        headers = self._add_or_replace_header(
                            headers,
                            name,
                            value,
                        )

                    if self.is_production:
                        headers = self._add_or_replace_header(
                            headers,
                            "Strict-Transport-Security",
                            "max-age=31536000; includeSubDomains",
                        )

                message = {
                    **message,
                    "headers": headers,
                }

            await send(message)

        try:
            await self.app(scope, receive, send_with_context)

        except Exception:
            logger.exception(
                "Request execution failed: method=%s path=%s",
                method,
                path,
            )
            raise

        finally:
            elapsed_ms = (
                time.perf_counter() - start_time
            ) * 1000

            logger.info(
                "Request completed: method=%s path=%s "
                "status=%s duration_ms=%.3f",
                method,
                path,
                response_status if response_status is not None else "unknown",
                elapsed_ms,
            )

            clear_request_id(request_token)


def register_middleware(app: Any) -> None:
    """Register SkillBridge AI request middleware."""

    app.add_middleware(RequestContextMiddleware)
