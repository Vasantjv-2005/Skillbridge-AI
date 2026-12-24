
"""
SkillBridge AI - Global Exception Handlers

Provides centralized exception handling for FastAPI.

Security principles:
- Never expose internal stack traces to API clients.
- Never return database or infrastructure exception details.
- Keep validation responses predictable.
- Log unexpected exceptions for internal investigation.
"""

import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.exceptions import AppException

logger = logging.getLogger("skillbridge.api.exceptions")


# ============================================================================
# Response helpers
# ============================================================================

def _get_request_id(request: Request) -> str | None:
    """Retrieve a request ID supplied by trusted middleware."""
    request_id = getattr(request.state, "request_id", None)

    if isinstance(request_id, str) and request_id:
        return request_id

    return None


def _error_response(
    *,
    status_code: int,
    code: str,
    message: str,
    request: Request,
    details: Any = None,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    """Build the standard API error response."""

    error: dict[str, Any] = {
        "code": code,
        "message": message,
    }

    if details is not None:
        error["details"] = details

    request_id = _get_request_id(request)

    response_content = {
        "success": False,
        "error": error,
        "request_id": request_id,
    }

    response_headers = dict(headers or {})

    if request_id:
        response_headers.setdefault("X-Request-ID", request_id)

    return JSONResponse(
        status_code=status_code,
        content=response_content,
        headers=response_headers,
    )


# ============================================================================
# Application exceptions
# ============================================================================

async def app_exception_handler(
    request: Request,
    exc: AppException,
) -> JSONResponse:
    """Handle expected SkillBridge AI application exceptions."""
    headers: dict[str, str] | None = None
    if exc.status_code == 401:
        headers = {"WWW-Authenticate": "Bearer"}

    if exc.status_code >= 500:
        logger.error(
            "Application server error: code=%s status=%s method=%s path=%s",
            exc.code,
            exc.status_code,
            request.method,
            request.url.path,
        )
    else:
        logger.info(
            "Application client error: code=%s status=%s method=%s path=%s",
            exc.code,
            exc.status_code,
            request.method,
            request.url.path,
        )

    return _error_response(
        status_code=exc.status_code,
        code=exc.code,
        message=exc.message,
        request=request,
        details=exc.details,
        headers=headers,
    )


# ============================================================================
# HTTP exceptions
# ============================================================================

async def http_exception_handler(
    request: Request,
    exc: StarletteHTTPException,
) -> JSONResponse:
    """Handle HTTP exceptions raised by the application or framework."""

    status_messages = {
        400: ("BAD_REQUEST", "The request could not be processed."),
        401: ("AUTHENTICATION_REQUIRED", "Authentication is required."),
        403: ("PERMISSION_DENIED", "You do not have permission to perform this action."),
        404: ("RESOURCE_NOT_FOUND", "The requested resource was not found."),
        405: ("METHOD_NOT_ALLOWED", "The requested HTTP method is not allowed."),
        409: ("RESOURCE_CONFLICT", "The request conflicts with the current resource state."),
        413: ("PAYLOAD_TOO_LARGE", "The uploaded content exceeds the allowed size."),
        415: ("UNSUPPORTED_MEDIA_TYPE", "The submitted media type is not supported."),
        429: ("RATE_LIMIT_EXCEEDED", "Too many requests. Please try again later."),
    }

    code, default_message = status_messages.get(
        exc.status_code,
        ("HTTP_ERROR", "The request could not be completed."),
    )

    # Only explicitly safe, application-authored string details are
    # returned for client errors. Arbitrary objects and server errors
    # receive generic messages.
    message = default_message

    if 400 <= exc.status_code < 500 and isinstance(exc.detail, str):
        message = exc.detail

    if exc.status_code >= 500:
        logger.error(
            "HTTP server error: status=%s method=%s path=%s",
            exc.status_code,
            request.method,
            request.url.path,
        )

    return _error_response(
        status_code=exc.status_code,
        code=code,
        message=message,
        request=request,
        headers=exc.headers,
    )


# ============================================================================
# Request validation exceptions
# ============================================================================

async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError,
) -> JSONResponse:
    """
    Handle invalid request payloads, query parameters, and path parameters.

    Input values are deliberately excluded to avoid accidentally
    exposing passwords, tokens, or other sensitive submitted data.
    """

    validation_errors = []

    for error in exc.errors():
        location = error.get("loc", ())
        safe_location = [
            str(part) if isinstance(part, (str, int)) else "unknown"
            for part in location
        ]

        validation_errors.append(
            {
                "field": ".".join(safe_location),
                "message": str(error.get("msg", "Invalid value.")),
                "type": str(error.get("type", "validation_error")),
            }
        )

    logger.info(
        "Request validation failed: method=%s path=%s error_count=%d",
        request.method,
        request.url.path,
        len(validation_errors),
    )

    return _error_response(
        status_code=422,
        code="VALIDATION_ERROR",
        message="One or more request fields failed validation.",
        request=request,
        details=validation_errors,
    )


# ============================================================================
# Unexpected exceptions
# ============================================================================

async def unhandled_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    """
    Handle unexpected exceptions without leaking implementation details.

    Full exception information is retained in server-side logs only.
    """

    logger.error(
        "Unhandled application exception: method=%s path=%s",
        request.method,
        request.url.path,
        exc_info=(type(exc), exc, exc.__traceback__),
    )

    return _error_response(
        status_code=500,
        code="INTERNAL_SERVER_ERROR",
        message="An unexpected error occurred. Please try again later.",
        request=request,
    )


# ============================================================================
# Registration
# ============================================================================

def register_exception_handlers(app: FastAPI) -> None:
    """
    Register global exception handlers on a FastAPI application.

    Call this once during application initialization.
    """

    app.add_exception_handler(
        AppException,
        app_exception_handler,
    )

    app.add_exception_handler(
        StarletteHTTPException,
        http_exception_handler,
    )

    app.add_exception_handler(
        RequestValidationError,
        validation_exception_handler,
    )

    app.add_exception_handler(
        Exception,
        unhandled_exception_handler,
    )
