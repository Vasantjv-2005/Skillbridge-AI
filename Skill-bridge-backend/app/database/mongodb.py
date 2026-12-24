
"""
SkillBridge AI - MongoDB Connection Manager

Provides centralized synchronous PyMongo connection management.

Responsibilities:
- Establish and verify MongoDB connections.
- Maintain a reusable MongoClient.
- Configure connection pooling and timeouts.
- Expose the application database safely.
- Provide database health checks.
- Close connections gracefully.

No database connection is created during module import.
"""

from __future__ import annotations

import logging
from threading import RLock
from typing import Any

from pymongo import MongoClient
from pymongo.database import Database
from pymongo.errors import PyMongoError

from app.core.config import settings

logger = logging.getLogger(__name__)

_client: MongoClient | None = None
_database: Database | None = None
_connection_lock = RLock()


def connect_to_mongo() -> Database:
    """
    Establish the MongoDB connection and verify connectivity.

    Returns:
        Connected application Database instance.

    Raises:
        RuntimeError: If MongoDB connection cannot be established.
    """
    global _client, _database

    with _connection_lock:
        if _client is not None and _database is not None:
            try:
                _client.admin.command("ping")
                return _database
            except PyMongoError:
                logger.warning(
                    "Existing MongoDB connection is unhealthy. Reconnecting."
                )
                _client.close()
                _client = None
                _database = None

        uri = settings.MONGODB_URI.get_secret_value()

        client = MongoClient(
            uri,
            serverSelectionTimeoutMS=(
                settings.MONGODB_SERVER_SELECTION_TIMEOUT_MS
            ),
            connectTimeoutMS=settings.MONGODB_CONNECT_TIMEOUT_MS,
            maxPoolSize=settings.MONGODB_MAX_POOL_SIZE,
            minPoolSize=settings.MONGODB_MIN_POOL_SIZE,
            appname="SkillBridgeAI",
            tz_aware=True,
        )

        try:
            client.admin.command("ping")

            database = client.get_database(
                settings.MONGODB_DB_NAME
            )

            _client = client
            _database = database

            logger.info(
                "Successfully connected to MongoDB database: %s",
                settings.MONGODB_DB_NAME,
            )

            return database

        except PyMongoError as exc:
            client.close()

            logger.exception("MongoDB connection failed.")

            raise RuntimeError(
                "Unable to establish a connection to MongoDB."
            ) from exc


def get_database() -> Database:
    """
    Retrieve the initialized application database.

    Raises:
        RuntimeError: If connect_to_mongo() has not succeeded.
    """
    with _connection_lock:
        if _database is None:
            raise RuntimeError(
                "MongoDB is not initialized. "
                "Call connect_to_mongo() during application startup."
            )

        return _database


def get_mongo_client() -> MongoClient:
    """
    Retrieve the initialized MongoClient.

    Raises:
        RuntimeError: If MongoDB has not been initialized.
    """
    with _connection_lock:
        if _client is None:
            raise RuntimeError(
                "MongoDB is not initialized. "
                "Call connect_to_mongo() during application startup."
            )

        return _client


def check_database_health() -> dict[str, Any]:
    """
    Check MongoDB connectivity using the ping command.

    Returns:
        A health-check result without exposing connection credentials.
    """
    with _connection_lock:
        if _client is None or _database is None:
            return {
                "status": "disconnected",
                "database": settings.MONGODB_DB_NAME,
                "healthy": False,
            }

        try:
            response = _client.admin.command("ping")

            return {
                "status": "connected",
                "database": _database.name,
                "healthy": response.get("ok") == 1.0,
            }

        except PyMongoError:
            logger.exception("MongoDB health check failed.")

            return {
                "status": "unhealthy",
                "database": settings.MONGODB_DB_NAME,
                "healthy": False,
            }


def close_mongo_connection() -> None:
    """
    Close MongoDB connections and reset connection state.

    Safe to call multiple times.
    """
    global _client, _database

    with _connection_lock:
        if _client is not None:
            _client.close()

        _client = None
        _database = None

        logger.info("MongoDB connection closed.")
