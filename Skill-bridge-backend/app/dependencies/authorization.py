
"""
SkillBridge AI - Authorization Dependencies

Provides reusable role-based access control (RBAC).

Responsibilities:
- Restrict endpoints to permitted user roles.
- Support multiple allowed roles.
- Reuse the authenticated user dependency.
- Reject unauthorized access with a consistent exception.

Authentication verifies identity.
Authorization verifies permissions.
"""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from fastapi import Depends

from app.dependencies.authentication import get_current_user


def require_roles(
    *allowed_roles: str,
) -> Callable[..., dict[str, Any]]:
    """
    Create a FastAPI dependency that enforces permitted roles.

    Example:
        @router.get("/admin")
        def admin_dashboard(
            user=Depends(require_roles("admin")),
        ):
            return {"message": "Welcome"}

        @router.get("/management")
        def management_dashboard(
            user=Depends(require_roles("admin", "investigator")),
        ):
            return {"user_id": str(user["_id"])}

    Args:
        allowed_roles: One or more permitted role names.

    Returns:
        A FastAPI dependency resolving to the authenticated user.

    Raises:
        ValueError: If no valid roles are supplied.
        AuthorizationException: If the user lacks permission.
    """
    normalized_roles = frozenset(
        role.strip().lower()
        for role in allowed_roles
        if isinstance(role, str) and role.strip()
    )

    if not normalized_roles:
        raise ValueError(
            "At least one valid authorization role must be provided."
        )

    def role_checker(
        current_user: dict[str, Any] = Depends(get_current_user),
    ) -> dict[str, Any]:
        """Verify the current user's role."""
        from app.core.exceptions import AuthorizationException

        user_role = current_user.get("role")

        if not isinstance(user_role, str):
            raise AuthorizationException(
                message="Your account does not have a valid role."
            )

        if user_role.strip().lower() not in normalized_roles:
            raise AuthorizationException(
                message="You do not have permission to access this resource."
            )

        return current_user

    return role_checker


def require_admin() -> Callable[..., dict[str, Any]]:
    """Restrict access to administrator accounts."""
    return require_roles("admin")


def require_authenticated_user() -> Callable[..., dict[str, Any]]:
    """Require any authenticated active account."""
    return get_current_user


__all__ = [
    "require_admin",
    "require_authenticated_user",
    "require_roles",
]
