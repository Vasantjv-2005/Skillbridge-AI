"""
SkillBridge AI - Root API Router

Mounts versioned API routers using the configured API_V1_PREFIX.
"""

from __future__ import annotations

from fastapi import APIRouter

from app.api.v1.router import api_v1_router
from app.core.config import settings

api_router = APIRouter()
api_router.include_router(api_v1_router, prefix=settings.API_V1_PREFIX)
