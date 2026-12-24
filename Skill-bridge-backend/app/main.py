"""
SkillBridge AI - FastAPI Application Factory & Entrypoint

Configures logging, lifespan MongoDB lifecycle, security middleware,
CORS, trusted hosts, exception handlers, and versioned API routers.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.api.router import api_router
from app.core.config import settings
from app.core.exception_handlers import register_exception_handlers
from app.core.logging import configure_logging
from app.core.middleware import register_middleware
from app.database.initialize import initialize_database
from app.database.mongodb import close_mongo_connection, connect_to_mongo

logger = logging.getLogger("skillbridge.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage MongoDB startup/initialization and graceful shutdown."""
    configure_logging()
    logger.info("Starting %s v%s (%s)", settings.APP_NAME, settings.APP_VERSION, settings.APP_ENV)

    if settings.APP_ENV != "testing":
        try:
            database = connect_to_mongo()
            initialize_database(database)
        except Exception:
            logger.exception(
                "MongoDB initialization failed during startup; readiness checks will report degraded."
            )

    yield

    close_mongo_connection()
    logger.info("Shutdown complete for %s", settings.APP_NAME)


def create_app() -> FastAPI:
    """Create and configure the SkillBridge AI FastAPI application."""
    docs_url = "/docs" if settings.ENABLE_API_DOCS else None
    redoc_url = "/redoc" if settings.ENABLE_API_DOCS else None
    openapi_url = "/openapi.json" if settings.ENABLE_API_DOCS else None

    application = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description=(
            "Intelligent Skill-to-Career Discovery and Transition Platform Backend (Phase 1)."
        ),
        docs_url=docs_url,
        redoc_url=redoc_url,
        openapi_url=openapi_url,
        lifespan=lifespan,
    )

    if settings.CORS_ORIGINS:
        application.add_middleware(
            CORSMiddleware,
            allow_origins=settings.CORS_ORIGINS,
            allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
            allow_methods=settings.CORS_ALLOWED_METHODS,
            allow_headers=settings.CORS_ALLOWED_HEADERS,
        )

    if settings.TRUSTED_HOSTS and settings.APP_ENV != "testing":
        application.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=settings.TRUSTED_HOSTS,
        )

    register_middleware(application)
    register_exception_handlers(application)
    application.include_router(api_router)

    @application.get("/", tags=["Root"], summary="API root metadata")
    def root() -> dict:
        return {
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "api_prefix": settings.API_V1_PREFIX,
            "docs_enabled": settings.ENABLE_API_DOCS,
        }

    return application


app = create_app()
