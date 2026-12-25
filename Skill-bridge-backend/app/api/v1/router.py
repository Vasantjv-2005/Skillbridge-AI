"""
SkillBridge AI - API v1 Router Aggregator

Registers all implemented Phase 1 and Phase 2 API v1 endpoint routers.
"""

from __future__ import annotations

from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    career_graph,
    careers,
    health,
    learning,
    profiles,
    recommendations,
    resumes,
    skill_gaps,
    skills,
    transitions,
    users,
)

api_v1_router = APIRouter()

api_v1_router.include_router(health.router)
api_v1_router.include_router(auth.router)
api_v1_router.include_router(users.router)
api_v1_router.include_router(profiles.router)
api_v1_router.include_router(resumes.router)
api_v1_router.include_router(skills.router)
api_v1_router.include_router(careers.router)
api_v1_router.include_router(career_graph.router)
api_v1_router.include_router(skill_gaps.router)
api_v1_router.include_router(recommendations.router)
api_v1_router.include_router(transitions.router)
api_v1_router.include_router(learning.router)
