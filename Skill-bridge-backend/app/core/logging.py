
"""
SkillBridge AI - Centralized Logging

Provides:
- Structured JSON logging.
- UTC timestamps.
- Request ID correlation through ContextVar.
- Consistent log fields.
- Exception traceback capture.
- Idempotent logging configuration.
- Configurable log levels.

Security:
- Does not serialize arbitrary LogRecord attributes.
- Does not automatically expose request headers, credentials,
  passwords, tokens, or request bodies.
- Application code must never include secrets in log messages.
"""

import json
import logging
import logging.config
import sys
from contextvars import ContextVar, Token
from datetime import UTC, datetime
from typing import Any

# ============================================================================
# Request context
# ============================================================================

request_id_context: ContextVar[str | None] = ContextVar(
    "skillbridge_request_id",
    default=None,
)


def set_request_id(request_id: str | None) -> Token[str | None]:
    """Set the request ID for the current execution context."""
    return request_id_context.set(request_id)


def get_request_id() -> str | None:
    """Return the request ID associated with the current context."""
    return request_id_context.get()


def clear_request_id(token: Token[str | None] | None = None) -> None:
    """Clear or restore the request ID in the current execution context."""
    if token is not None:
        request_id_context.reset(token)
    else:
        request_id_context.set(None)


# ============================================================================
# Logging filter
# ============================================================================

class RequestContextFilter(logging.Filter):
    """Attach request correlation information to each log record."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = get_request_id()
        return True


# ============================================================================
# Structured JSON formatter
# ============================================================================

class JSONFormatter(logging.Formatter):
    """
    Format log records as structured JSON.

    Only explicitly selected fields are serialized. Arbitrary extra
    attributes are deliberately excluded to reduce accidental exposure
    of sensitive information.
    """

    def format(self, record: logging.LogRecord) -> str:
        log_entry: dict[str, Any] = {
            "timestamp": datetime.fromtimestamp(
                record.created,
                tz=UTC,
            ).isoformat(timespec="milliseconds"),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "request_id": getattr(record, "request_id", None),
        }

        if record.exc_info:
            log_entry["exception"] = self.formatException(record.exc_info)

        if record.stack_info:
            log_entry["stack"] = self.formatStack(record.stack_info)

        return json.dumps(
            log_entry,
            ensure_ascii=False,
            default=str,
        )


# ============================================================================
# Configuration
# ============================================================================

_LOGGING_CONFIGURED = False


def configure_logging(
    log_level: str | None = None,
    *,
    force: bool = False,
) -> None:
    """
    Configure application-wide structured logging.

    Args:
        log_level:
            Optional logging level override. When omitted, the value
            is loaded from app.core.config.settings.LOG_LEVEL.

        force:
            Reconfigure logging even if configuration has already
            been applied.

    The function is safe to call multiple times.
    """

    global _LOGGING_CONFIGURED

    if _LOGGING_CONFIGURED and not force:
        return

    if log_level is None:
        from app.core.config import settings

        log_level = settings.LOG_LEVEL

    normalized_level = log_level.strip().upper()

    numeric_level = logging.getLevelName(normalized_level)

    if not isinstance(numeric_level, int):
        raise ValueError(
            f"Invalid logging level: {log_level!r}"
        )

    handler = logging.StreamHandler(sys.stdout)
    handler.setLevel(numeric_level)
    handler.setFormatter(JSONFormatter())
    handler.addFilter(RequestContextFilter())

    root_logger = logging.getLogger()
    root_logger.handlers.clear()
    root_logger.addHandler(handler)
    root_logger.setLevel(numeric_level)

    # Keep framework loggers consistent with application logging.
    for logger_name in (
        "uvicorn",
        "uvicorn.error",
        "uvicorn.access",
        "fastapi",
    ):
        framework_logger = logging.getLogger(logger_name)
        framework_logger.handlers.clear()
        framework_logger.setLevel(numeric_level)
        framework_logger.propagate = True

    _LOGGING_CONFIGURED = True


# ============================================================================
# Logger factory
# ============================================================================

def get_logger(name: str) -> logging.Logger:
    """
    Return a named application logger.

    Example:
        logger = get_logger(__name__)
        logger.info("Application service initialized")
    """

    if not isinstance(name, str) or not name.strip():
        raise ValueError("Logger name must be a non-empty string.")

    return logging.getLogger(name.strip())


# ============================================================================
# Application logger
# ============================================================================

logger = get_logger("skillbridge")
