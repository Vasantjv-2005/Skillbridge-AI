"""
SkillBridge AI - Health Check Endpoints

Exposes liveness and database readiness endpoints without leaking
credentials or connection strings.
"""

from __future__ import annotations

from fastapi import APIRouter, Response, status

from app.core.config import settings
from app.database.mongodb import check_database_health
from app.schemas.common import APIResponse, HealthStatusResponse

router = APIRouter(prefix="/health", tags=["Health"])


@router.get(
    "",
    response_model=APIResponse[HealthStatusResponse],
    summary="Application liveness check",
)
def health_check() -> dict:
    db_health = check_database_health()
    return {
        "success": True,
        "message": "Service is running.",
        "data": {
            "status": "ok",
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "environment": settings.APP_ENV,
            "database": db_health,
        },
    }


@router.get(
    "/database",
    response_model=APIResponse[HealthStatusResponse],
    summary="MongoDB readiness check",
)
def database_health_check(response: Response) -> dict:
    db_health = check_database_health()
    is_healthy = bool(db_health.get("healthy"))
    if not is_healthy:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE

    return {
        "success": is_healthy,
        "message": "Database is healthy." if is_healthy else "Database is unavailable.",
        "data": {
            "status": "ok" if is_healthy else "degraded",
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "environment": settings.APP_ENV,
            "database": db_health,
        },
    }
