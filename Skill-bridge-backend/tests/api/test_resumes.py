"""API tests for resume upload, extraction, deduplication, and validation."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from tests.conftest import make_docx_bytes, make_minimal_pdf_bytes


@pytest.mark.api
def test_resume_upload_deduplicates_user_skills(
    client: TestClient,
    user_headers: dict[str, str],
) -> None:
    docx_bytes = make_docx_bytes(
        [
            "Alex Candidate",
            "Skills",
            "Python 3, SQL, FastAPI, Docker",
            "Experience",
            "Software Engineer at Beta Inc | 2022 - Present",
            "Education",
            "B.Sc. in Computer Science, Metro University, 2021",
        ]
    )

    upload1 = client.post(
        "/api/v1/resumes/upload",
        headers=user_headers,
        files={
            "file": (
                "../../alex_resume.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert upload1.status_code == 201
    data1 = upload1.json()["data"]
    assert data1["filename"] == "alex_resume.docx"
    assert data1["status"] == "completed"
    assert data1["persisted_skill_count"] >= 4
    resume_id = data1["resume_id"]

    # Re-uploading same resume must NOT create duplicate user_skills
    upload2 = client.post(
        "/api/v1/resumes/upload",
        headers=user_headers,
        files={
            "file": (
                "alex_resume_v2.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert upload2.status_code == 201
    assert upload2.json()["data"]["persisted_skill_count"] == 0

    # List, fetch, and delete resume metadata
    assert len(client.get("/api/v1/resumes", headers=user_headers).json()["data"]) == 2
    assert client.get(f"/api/v1/resumes/{resume_id}", headers=user_headers).status_code == 200
    assert client.delete(f"/api/v1/resumes/{resume_id}", headers=user_headers).status_code == 200


@pytest.mark.api
def test_resume_upload_pdf_and_security_rejections(
    client: TestClient,
    user_headers: dict[str, str],
) -> None:
    pdf_bytes = make_minimal_pdf_bytes("Skills Python SQL FastAPI")
    ok_pdf = client.post(
        "/api/v1/resumes/upload",
        headers=user_headers,
        files={"file": ("cv.pdf", pdf_bytes, "application/pdf")},
    )
    assert ok_pdf.status_code == 201
    assert ok_pdf.json()["data"]["status"] == "completed"

    # Spoofed MIME with fake payload rejected
    spoof = client.post(
        "/api/v1/resumes/upload",
        headers=user_headers,
        files={"file": ("fake.pdf", b"not-a-pdf-payload", "application/pdf")},
    )
    assert spoof.status_code == 415

    # Unsupported extension rejected
    bad_ext = client.post(
        "/api/v1/resumes/upload",
        headers=user_headers,
        files={"file": ("malware.exe", b"MZ...", "application/octet-stream")},
    )
    assert bad_ext.status_code == 415
