"""Unit tests for resume upload validation, parsing, and entity extraction."""

from __future__ import annotations

import zipfile
from io import BytesIO

import pytest

from app.ai.extraction.education_extractor import extract_education
from app.ai.extraction.experience_extractor import extract_experience
from app.ai.extraction.resume_parser import parse_resume_bytes
from app.ai.extraction.skill_extractor import SkillExtractor
from app.ai.preprocessing.resume_preprocessor import preprocess_resume_text
from app.core.exceptions import (
    FileTooLargeException,
    ResumeProcessingException,
    UnsupportedFileTypeException,
)
from app.utils.file_utils import sanitize_filename, validate_resume_upload
from tests.conftest import make_docx_bytes, make_minimal_pdf_bytes


@pytest.mark.unit
def test_sanitize_filename_blocks_path_traversal() -> None:
    assert sanitize_filename("../../etc/passwd.pdf") == "passwd.pdf"
    assert sanitize_filename("C:\\Users\\evil\\..\\resume.docx") == "resume.docx"
    assert ".." not in sanitize_filename("...//bad\x00name.pdf")


@pytest.mark.unit
def test_validate_resume_upload_rejects_spoofed_and_oversized() -> None:
    with pytest.raises(UnsupportedFileTypeException):
        validate_resume_upload(
            filename="fake.pdf",
            content_type="application/pdf",
            content=b"NOT A REAL PDF FILE",
            max_size_bytes=1024 * 1024,
        )

    with pytest.raises(UnsupportedFileTypeException):
        validate_resume_upload(
            filename="script.exe",
            content_type="application/pdf",
            content=b"%PDF-1.4 fake",
            max_size_bytes=1024 * 1024,
        )

    with pytest.raises(FileTooLargeException):
        validate_resume_upload(
            filename="big.pdf",
            content_type="application/pdf",
            content=b"%PDF-1.4 " + b"x" * 200,
            max_size_bytes=100,
        )

    # Zip missing DOCX entries must be rejected
    bad_zip = BytesIO()
    with zipfile.ZipFile(bad_zip, "w") as zf:
        zf.writestr("hello.txt", "not a docx")
    with pytest.raises(UnsupportedFileTypeException):
        validate_resume_upload(
            filename="bad.docx",
            content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            content=bad_zip.getvalue(),
            max_size_bytes=1024 * 1024,
        )


@pytest.mark.unit
def test_docx_extraction_skills_education_experience() -> None:
    content = make_docx_bytes(
        [
            "Jane Doe",
            "Technical Skills",
            "Python 3, SQL, FastAPI, Docker, C++, Node.js, Communication",
            "Experience",
            "Backend Developer at Acme Corp | Jan 2022 - Present",
            "Built REST APIs and microservices using Python and MongoDB.",
            "Education",
            "Bachelor of Technology in Computer Science, State University, 2021",
        ]
    )
    parsed = parse_resume_bytes(content, ".docx")
    preprocessed = preprocess_resume_text(parsed.raw_text)

    extractor = SkillExtractor()
    skills = extractor.extract(preprocessed)
    canonical = {s.canonical_name for s in skills}
    assert {"Python", "SQL", "FastAPI", "Docker", "C++", "Node.js", "MongoDB", "Communication"} <= canonical
    # Verify 'go' is not falsely matched
    assert "Go" not in canonical

    edu = extract_education(preprocessed)
    assert len(edu) >= 1
    assert edu[0].year == "2021"

    exp = extract_experience(preprocessed)
    assert len(exp) >= 1
    assert "Backend Developer" in (exp[0].title or "")
    assert "Acme Corp" in (exp[0].company or "")


@pytest.mark.unit
def test_pdf_extraction_and_malformed_handling() -> None:
    pdf_bytes = make_minimal_pdf_bytes("Skills Python SQL Docker FastAPI")
    parsed = parse_resume_bytes(pdf_bytes, ".pdf")
    assert parsed.page_count == 1
    assert "Python" in parsed.raw_text

    with pytest.raises(ResumeProcessingException):
        parse_resume_bytes(b"%PDF-1.4 corrupted garbage", ".pdf")
