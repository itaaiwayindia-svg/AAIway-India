"""Pydantic request and response schemas for the AAIWay India backend."""

from __future__ import annotations

import re

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

CONTROL_CHARS_RE = re.compile(r"[\x00-\x1f\x7f]")
MULTISPACE_RE = re.compile(r"[ \t]+")


def _clean_single_line(value: str, field_label: str) -> str:
    if "\r" in value or "\n" in value or "\x00" in value:
        raise ValueError(f"{field_label} must be a single line with no control characters.")
    cleaned = MULTISPACE_RE.sub(" ", value).strip()
    if CONTROL_CHARS_RE.search(cleaned):
        raise ValueError(f"{field_label} contains unsupported control characters.")
    return cleaned


class ContactRequest(BaseModel):
    """Payload for the 'Schedule Appointment' contact form."""

    model_config = ConfigDict(extra="forbid")

    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr = Field(..., max_length=120)
    subject: str = Field(..., min_length=2, max_length=150)
    message: str = Field(default="", max_length=3000)
    # Hidden honeypot field left blank by real visitors; checked in main.py.
    website: str = Field(default="", max_length=200)

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value: object) -> str:
        if not isinstance(value, str):
            raise ValueError("Name must be text.")
        return _clean_single_line(value, "Name")

    @field_validator("subject", mode="before")
    @classmethod
    def validate_subject(cls, value: object) -> str:
        if not isinstance(value, str):
            raise ValueError("Subject must be text.")
        return _clean_single_line(value, "Subject")

    @field_validator("message", mode="before")
    @classmethod
    def validate_message(cls, value: object) -> str:
        if value is None:
            return ""
        if not isinstance(value, str):
            raise ValueError("Message must be text.")
        if "\x00" in value:
            raise ValueError("Message contains unsupported control characters.")
        normalised = value.replace("\r\n", "\n").replace("\r", "\n").strip()
        # Allow newlines and tabs inside message body, reject other ASCII control bytes.
        cleaned = re.sub(r"[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]", "", normalised)
        return cleaned

    @field_validator("website", mode="before")
    @classmethod
    def validate_honeypot(cls, value: object) -> str:
        if value is None:
            return ""
        return str(value).strip()


class ContactResponse(BaseModel):
    ok: bool
    message: str
    delivered: bool


class HealthResponse(BaseModel):
    status: str
    env: str
    pages_count: int
    posts_count: int