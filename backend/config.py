"""Centralised configuration loaded from backend/.env."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
ENV_FILE = BACKEND_DIR / ".env"

# Load backend/.env without overriding real environment variables set by the host.
load_dotenv(dotenv_path=ENV_FILE, override=False)


def _parse_bool(name: str, default: bool) -> bool:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    val = raw.strip().lower()
    if val in {"1", "true", "yes", "on"}:
        return True
    if val in {"0", "false", "no", "off"}:
        return False
    raise ValueError(f"Invalid boolean for {name}: {raw!r}")


def _parse_int(name: str, default: int, *, minimum: int, maximum: int | None = None) -> int:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        value = int(raw.strip())
    except ValueError as exc:
        raise ValueError(f"Invalid integer for {name}: {raw!r}") from exc
    if value < minimum:
        raise ValueError(f"{name} must be >= {minimum}, got {value}")
    if maximum is not None and value > maximum:
        raise ValueError(f"{name} must be <= {maximum}, got {value}")
    return value


def _parse_origins(raw: str | None) -> tuple[str, ...]:
    if not raw or not raw.strip():
        return (
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "https://aaiwayindia.in",
            "https://www.aaiwayindia.in",
        )
    origins = tuple(item.strip().rstrip("/") for item in raw.split(",") if item.strip())
    return origins


@dataclass(frozen=True, slots=True)
class Settings:
    app_env: str
    allowed_origins: tuple[str, ...]
    trust_proxy_headers: bool

    contact_rate_limit_max: int
    contact_rate_limit_window_seconds: int

    smtp_enabled: bool
    smtp_host: str
    smtp_port: int
    smtp_use_tls: bool
    smtp_use_ssl: bool
    smtp_username: str
    smtp_password: str = field(repr=False)
    smtp_from_email: str
    contact_recipient_email: str

    site_data_path: Path = BACKEND_DIR / "data" / "site.json"
    frontend_dist_dir: Path = PROJECT_ROOT / "frontend" / "dist"
    dev_messages_log_path: Path = BACKEND_DIR / "messages.jsonl"

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    def validate(self) -> None:
        if self.app_env not in {"development", "production"}:
            raise ValueError(
                f"APP_ENV must be 'development' or 'production', got {self.app_env!r}"
            )
        if self.smtp_use_tls and self.smtp_use_ssl:
            raise ValueError("SMTP_USE_TLS and SMTP_USE_SSL cannot both be true.")
        if self.smtp_enabled:
            required = {
                "SMTP_HOST": self.smtp_host,
                "SMTP_USERNAME": self.smtp_username,
                "SMTP_PASSWORD": self.smtp_password,
                "SMTP_FROM_EMAIL": self.smtp_from_email,
                "CONTACT_RECIPIENT_EMAIL": self.contact_recipient_email,
            }
            missing = [k for k, v in required.items() if not v.strip()]
            if missing:
                raise ValueError(
                    f"SMTP_ENABLED=true requires these environment variables: {', '.join(missing)}"
                )
            if self.smtp_password == "your-16-char-app-password-here":
                raise ValueError(
                    "SMTP_PASSWORD is still set to the placeholder value in backend/.env."
                )


def load_settings() -> Settings:
    settings = Settings(
        app_env=os.getenv("APP_ENV", "development").strip().lower(),
        allowed_origins=_parse_origins(os.getenv("ALLOWED_ORIGINS")),
        trust_proxy_headers=_parse_bool("TRUST_PROXY_HEADERS", False),
        contact_rate_limit_max=_parse_int("CONTACT_RATE_LIMIT_MAX", 5, minimum=1, maximum=100),
        contact_rate_limit_window_seconds=_parse_int(
            "CONTACT_RATE_LIMIT_WINDOW_SECONDS", 900, minimum=10, maximum=86400
        ),
        smtp_enabled=_parse_bool("SMTP_ENABLED", False),
        smtp_host=os.getenv("SMTP_HOST", "smtp.gmail.com").strip(),
        smtp_port=_parse_int("SMTP_PORT", 587, minimum=1, maximum=65535),
        smtp_use_tls=_parse_bool("SMTP_USE_TLS", True),
        smtp_use_ssl=_parse_bool("SMTP_USE_SSL", False),
        smtp_username=os.getenv("SMTP_USERNAME", "").strip(),
        smtp_password=os.getenv("SMTP_PASSWORD", "").strip(),
        smtp_from_email=os.getenv("SMTP_FROM_EMAIL", "").strip(),
        contact_recipient_email=os.getenv("CONTACT_RECIPIENT_EMAIL", "aaiwayindia@gmail.com").strip(),
    )
    settings.validate()
    return settings


settings = load_settings()