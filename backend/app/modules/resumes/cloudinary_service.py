
"""Cloudinary storage helpers for private SmartHire resumes."""

import cloudinary
import cloudinary.uploader
import cloudinary.utils

from flask import current_app


def configure_cloudinary():
    """Configure Cloudinary using Flask application settings."""

    cloud_name = current_app.config.get("CLOUDINARY_CLOUD_NAME")
    api_key = current_app.config.get("CLOUDINARY_API_KEY")
    api_secret = current_app.config.get("CLOUDINARY_API_SECRET")

    if not all([cloud_name, api_key, api_secret]):
        raise RuntimeError("Cloudinary credentials are not configured.")

    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret,
        secure=True,
    )


def upload_resume(file_object, public_id):
    """Upload a resume as a private authenticated raw asset."""

    configure_cloudinary()

    return cloudinary.uploader.upload(
        file_object,
        resource_type="raw",
        type="authenticated",
        folder=current_app.config.get(
            "CLOUDINARY_FOLDER", "smarthire/resumes"
        ),
        public_id=public_id,
        overwrite=False,
        unique_filename=False,
        use_filename=False,
    )


def delete_resume(public_id):
    """Delete a stored resume from Cloudinary."""

    configure_cloudinary()

    return cloudinary.uploader.destroy(
        public_id,
        resource_type="raw",
        type="authenticated",
        invalidate=True,
    )


def generate_resume_download_url(public_id, file_format):
    """Generate a time-limited signed download URL."""

    configure_cloudinary()

    return cloudinary.utils.private_download_url(
        public_id,
        file_format,
        resource_type="raw",
        type="authenticated",
        attachment=True,
    )
