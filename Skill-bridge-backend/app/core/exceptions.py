
"""
SkillBridge AI - Application Exceptions

Defines structured application exceptions used across API endpoints,
services, repositories, authentication, and AI processing.

All application exceptions expose:
- A stable machine-readable error code.
- A safe client-facing message.
- An HTTP status code.
- Optional structured details.

Never place passwords, tokens, database credentials, or other secrets
inside exception messages or details.
"""

from typing import Any

from fastapi import status


class AppException(Exception):
    """
    Base class for all expected SkillBridge AI application exceptions.
    """

    def __init__(
        self,
        message: str = "An application error occurred.",
        *,
        code: str = "APPLICATION_ERROR",
        status_code: int = status.HTTP_400_BAD_REQUEST,
        details: Any = None,
    ) -> None:
        if not isinstance(message, str) or not message.strip():
            raise ValueError("Exception message must be a non-empty string.")

        if not isinstance(code, str) or not code.strip():
            raise ValueError("Exception code must be a non-empty string.")

        if not 400 <= status_code <= 599:
            raise ValueError(
                "Application exception status code must be between 400 and 599."
            )

        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details

        super().__init__(message)


# ============================================================================
# Authentication and authorization
# ============================================================================

class AuthenticationException(AppException):
    """Raised when authentication is missing or invalid."""

    def __init__(
        self,
        message: str = "Authentication is required.",
        *,
        code: str = "AUTHENTICATION_REQUIRED",
    ) -> None:
        super().__init__(
            message,
            code=code,
            status_code=status.HTTP_401_UNAUTHORIZED,
        )


class InvalidCredentialsException(AuthenticationException):
    """Raised when supplied login credentials are invalid."""

    def __init__(self) -> None:
        super().__init__(
            "The supplied credentials are invalid.",
            code="INVALID_CREDENTIALS",
        )


class InvalidTokenException(AuthenticationException):
    """Raised when an authentication token is invalid."""

    def __init__(self) -> None:
        super().__init__(
            "The authentication token is invalid.",
            code="TOKEN_INVALID",
        )


class ExpiredTokenException(AuthenticationException):
    """Raised when an authentication token has expired."""

    def __init__(self) -> None:
        super().__init__(
            "The authentication token has expired.",
            code="TOKEN_EXPIRED",
        )


class AuthorizationException(AppException):
    """Raised when a user lacks permission to perform an action."""

    def __init__(
        self,
        message: str = "You do not have permission to perform this action.",
    ) -> None:
        super().__init__(
            message,
            code="PERMISSION_DENIED",
            status_code=status.HTTP_403_FORBIDDEN,
        )


# ============================================================================
# Resource exceptions
# ============================================================================

class ResourceNotFoundException(AppException):
    """Raised when a requested resource does not exist."""

    def __init__(
        self,
        resource: str = "Resource",
        *,
        identifier: str | None = None,
    ) -> None:
        message = f"{resource} was not found."

        if identifier:
            message = f"{resource} was not found."

        super().__init__(
            message,
            code="RESOURCE_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )


class ResourceAlreadyExistsException(AppException):
    """Raised when attempting to create an existing resource."""

    def __init__(
        self,
        resource: str = "Resource",
        message: str | None = None,
    ) -> None:
        super().__init__(
            message or f"{resource} already exists.",
            code="RESOURCE_ALREADY_EXISTS",
            status_code=status.HTTP_409_CONFLICT,
        )


class ResourceConflictException(AppException):
    """Raised when a resource operation conflicts with its current state."""

    def __init__(
        self,
        message: str = "The requested operation conflicts with the resource state.",
    ) -> None:
        super().__init__(
            message,
            code="RESOURCE_CONFLICT",
            status_code=status.HTTP_409_CONFLICT,
        )


# ============================================================================
# Input and file validation
# ============================================================================

class BusinessValidationException(AppException):
    """Raised when application-level business rules are violated."""

    def __init__(
        self,
        message: str = "The supplied information does not meet application requirements.",
        *,
        details: Any = None,
    ) -> None:
        super().__init__(
            message,
            code="BUSINESS_VALIDATION_ERROR",
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            details=details,
        )


class FileTooLargeException(AppException):
    """Raised when an uploaded file exceeds the permitted size."""

    def __init__(
        self,
        message: str = "The uploaded file exceeds the maximum allowed size.",
    ) -> None:
        super().__init__(
            message,
            code="FILE_TOO_LARGE",
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
        )


class UnsupportedFileTypeException(AppException):
    """Raised when an uploaded file has an unsupported format."""

    def __init__(
        self,
        message: str = "The uploaded file type is not supported.",
    ) -> None:
        super().__init__(
            message,
            code="UNSUPPORTED_FILE_TYPE",
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
        )


# ============================================================================
# Resume processing exceptions
# ============================================================================

class ResumeProcessingException(AppException):
    """Raised when resume parsing or extraction fails."""

    def __init__(
        self,
        message: str = "The resume could not be processed.",
    ) -> None:
        super().__init__(
            message,
            code="RESUME_PROCESSING_FAILED",
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        )


# ============================================================================
# AI and career intelligence exceptions
# ============================================================================

class AIProcessingException(AppException):
    """Raised when an AI processing operation fails."""

    def __init__(
        self,
        message: str = "The AI processing operation could not be completed.",
    ) -> None:
        super().__init__(
            message,
            code="AI_PROCESSING_FAILED",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class CareerRecommendationException(AppException):
    """Raised when career recommendations cannot be generated."""

    def __init__(
        self,
        message: str = "Career recommendations could not be generated.",
    ) -> None:
        super().__init__(
            message,
            code="CAREER_RECOMMENDATION_FAILED",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class CareerPathNotFoundException(AppException):
    """Raised when no valid career transition path is found."""

    def __init__(
        self,
        message: str = "No suitable career transition path was found.",
    ) -> None:
        super().__init__(
            message,
            code="CAREER_PATH_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
        )


# ============================================================================
# Database and integration exceptions
# ============================================================================

class DatabaseException(AppException):
    """Raised when a database operation fails."""

    def __init__(
        self,
        message: str = "A database operation could not be completed.",
    ) -> None:
        super().__init__(
            message,
            code="DATABASE_ERROR",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class ExternalServiceException(AppException):
    """Raised when an external integration is unavailable or fails."""

    def __init__(
        self,
        service: str = "External service",
        message: str | None = None,
    ) -> None:
        super().__init__(
            message or f"{service} is temporarily unavailable.",
            code="EXTERNAL_SERVICE_ERROR",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


# ============================================================================
# Rate limiting
# ============================================================================

class RateLimitExceededException(AppException):
    """Raised when a client exceeds an allowed request rate."""

    def __init__(
        self,
        message: str = "Too many requests. Please try again later.",
    ) -> None:
        super().__init__(
            message,
            code="RATE_LIMIT_EXCEEDED",
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        )
