
"""Secure resume upload, extraction and management API."""

import io
import logging
import uuid
from pathlib import Path

from docx import Document
from flask import Blueprint, current_app, g, redirect, request
from pypdf import PdfReader
from werkzeug.utils import secure_filename

from app.db import execute, query_all, query_one
from app.modules.resumes.cloudinary_service import (
    upload_resume,
    delete_resume,
    generate_resume_download_url,
)
from app.utils.responses import error_response, success_response
from app.utils.security import role_required

resumes_bp = Blueprint("resumes", __name__)
logger = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {"pdf", "docx"}


def extract_resume_text(file_bytes, extension):
    """Extract text from a PDF or DOCX document."""

    if extension == "pdf":
        reader = PdfReader(io.BytesIO(file_bytes))

        if reader.is_encrypted:
            raise ValueError("Password-protected PDFs are not supported.")

        text = "\n".join(page.extract_text() or "" for page in reader.pages)

    elif extension == "docx":
        document = Document(io.BytesIO(file_bytes))
        text = "\n".join(paragraph.text for paragraph in document.paragraphs)

    else:
        raise ValueError("Unsupported resume format.")

    if not text.strip():
        raise ValueError(
            "No readable text was found. Please upload a text-based PDF or DOCX."
        )

    return text.strip()


def get_owned_resume(resume_id):
    """Return a resume only if it belongs to the logged-in Fresher."""

    return query_one(
        """
        SELECT id, fresher_user_id, original_filename, stored_filename,
               file_path, file_format, file_size_bytes,
               extraction_status, uploaded_at
        FROM resumes
        WHERE id = %s AND fresher_user_id = %s
        """,
        (resume_id, g.current_user["id"]),
    )


@resumes_bp.get("/status")
@role_required("fresher")
def resume_module_status():
    return success_response(
        {
            "phase": "Phase 2",
            "supported_formats": ["pdf", "docx"],
            "ready": True,
            "storage": "Cloudinary",
        },
        "Resume module is ready.",
    )


@resumes_bp.post("/upload")
@role_required("fresher")
def upload_fresher_resume():
    """Validate, extract and upload a Fresher resume."""

    uploaded_file = request.files.get("resume")

    if not uploaded_file or not uploaded_file.filename:
        return error_response("Please select a resume file.", 422)

    original_filename = secure_filename(uploaded_file.filename)

    if not original_filename:
        return error_response("Invalid filename.", 422)

    extension = Path(original_filename).suffix.lower().lstrip(".")

    if extension not in ALLOWED_EXTENSIONS:
        return error_response("Only PDF and DOCX files are allowed.", 422)

    file_bytes = uploaded_file.read()

    if not file_bytes:
        return error_response("The uploaded file is empty.", 422)

    max_bytes = current_app.config.get("MAX_RESUME_SIZE_MB", 5) * 1024 * 1024

    if len(file_bytes) > max_bytes:
        return error_response(
            f"Resume must be smaller than {current_app.config.get('MAX_RESUME_SIZE_MB', 5)} MB.",
            413,
        )

    # Basic file signature checks before parsing.
    if extension == "pdf" and not file_bytes.startswith(b"%PDF-"):
        return error_response("The uploaded file is not a valid PDF.", 422)

    if extension == "docx" and not file_bytes.startswith(b"PK"):
        return error_response("The uploaded file is not a valid DOCX.", 422)

    try:
        extracted_text = extract_resume_text(file_bytes, extension)
    except Exception as exc:
        logger.warning("Resume extraction failed: %s", exc)
        return error_response(
            "Unable to read this resume. Please upload a valid PDF or DOCX.",
            422,
        )

    user_id = g.current_user["id"]
    stored_filename = f"{uuid.uuid4().hex}.{extension}"
    public_id = f"fresher_{user_id}_{uuid.uuid4().hex}"

    uploaded_asset = None

    try:
        # Store the actual document in authenticated Cloudinary storage.
        uploaded_asset = upload_resume(io.BytesIO(file_bytes), public_id)

        cloudinary_public_id = uploaded_asset.get("public_id")

        if not cloudinary_public_id:
            raise RuntimeError("Cloudinary did not return an asset ID.")

        # Preserve existing resumes. The new resume becomes primary.
        execute(
            """
            UPDATE resumes
            SET is_primary = FALSE
            WHERE fresher_user_id = %s
            """,
            (user_id,),
        )

        resume_id = execute(
            """
            INSERT INTO resumes (
                fresher_user_id,
                original_filename,
                stored_filename,
                file_path,
                file_format,
                file_size_bytes,
                extracted_text,
                extraction_status,
                is_primary
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                user_id,
                original_filename,
                stored_filename,
                cloudinary_public_id,
                extension,
                len(file_bytes),
                extracted_text,
                "extracted",
                True,
            ),
        )

        return success_response(
            {
                "resume": {
                    "id": resume_id,
                    "original_filename": original_filename,
                    "file_format": extension,
                    "file_size_bytes": len(file_bytes),
                    "extraction_status": "extracted",
                    "is_primary": True,
                }
            },
            "Resume uploaded and text extracted successfully.",
            201,
        )

    except Exception:
        logger.exception("Resume upload or database save failed.")

        # Remove the newly uploaded cloud asset if the database save fails.
        if uploaded_asset and uploaded_asset.get("public_id"):
            try:
                delete_resume(uploaded_asset["public_id"])
            except Exception:
                logger.exception("Cloudinary cleanup failed.")

        return error_response(
            "Resume upload failed. Please try again.",
            500,
        )


@resumes_bp.get("/")
@role_required("fresher")
def list_fresher_resumes():
    """List resumes belonging to the logged-in Fresher."""

    resumes = query_all(
        """
        SELECT id, original_filename, file_format, file_size_bytes,
               extraction_status, is_primary, uploaded_at
        FROM resumes
        WHERE fresher_user_id = %s
        ORDER BY uploaded_at DESC
        """,
        (g.current_user["id"],),
    )

    return success_response(
        {"resumes": resumes},
        "Resumes fetched successfully.",
    )


@resumes_bp.get("/download/<int:resume_id>")
@role_required("fresher")
def download_fresher_resume(resume_id):
    """Generate a protected download URL for an owned resume."""

    resume = get_owned_resume(resume_id)

    if not resume:
        return error_response("Resume not found.", 404)

    try:
        download_url = generate_resume_download_url(
            resume["file_path"],
            resume["file_format"],
        )

        return redirect(download_url, code=302)

    except Exception:
        logger.exception("Resume download URL generation failed.")
        return error_response("Unable to download this resume.", 500)


@resumes_bp.delete("/<int:resume_id>")
@role_required("fresher")
def delete_fresher_resume(resume_id):
    """Delete an owned resume from Cloudinary and MySQL."""

    resume = get_owned_resume(resume_id)

    if not resume:
        return error_response("Resume not found.", 404)

    try:
        result = delete_resume(resume["file_path"])

        if result.get("result") not in ("ok", "not found"):
            raise RuntimeError("Cloudinary did not confirm deletion.")

        execute(
            """
            DELETE FROM resumes
            WHERE id = %s AND fresher_user_id = %s
            """,
            (resume_id, g.current_user["id"]),
        )

        return success_response(
            None,
            "Resume deleted successfully.",
        )

    except Exception:
        logger.exception("Resume deletion failed.")
        return error_response(
            "Unable to delete this resume. Please try again.",
            500,
        )
