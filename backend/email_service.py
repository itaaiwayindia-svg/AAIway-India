"""SMTP email delivery service for the AAIWay India contact form."""

from __future__ import annotations

import json
import logging
import smtplib
import ssl
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from config import Settings, settings
from schemas import ContactRequest

logger = logging.getLogger("aaiway.email")

IST = timezone(timedelta(hours=5, minutes=30))
SMTP_TIMEOUT_SECONDS = 15


class EmailDeliveryError(RuntimeError):
    """Raised when an appointment email cannot be delivered."""


@dataclass(frozen=True, slots=True)
class DeliveryResult:
    delivered: bool
    detail: str


def _assert_safe_header(value: str, label: str) -> str:
    if "\r" in value or "\n" in value or "\x00" in value:
        raise EmailDeliveryError(f"Unsafe characters detected in {label} header.")
    return value


def _build_email_message(
    payload: ContactRequest,
    *,
    cfg: Settings,
    client_ip: str,
    submitted_at: datetime,
) -> EmailMessage:
    ist_time = submitted_at.astimezone(IST).strftime("%d %b %Y, %I:%M %p IST")
    utc_time = submitted_at.astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

    from_addr = _assert_safe_header(cfg.smtp_from_email or cfg.contact_recipient_email, "From")
    to_addr = _assert_safe_header(cfg.contact_recipient_email, "To")
    reply_to = _assert_safe_header(str(payload.email), "Reply-To")
    subject = _assert_safe_header(f"[AAIWay India] {payload.subject}", "Subject")

    body_text = payload.message if payload.message else "(No additional message provided)"

    msg = EmailMessage()
    msg["From"] = f"AAIWay India Website <{from_addr}>"
    msg["To"] = to_addr
    msg["Reply-To"] = reply_to
    msg["Subject"] = subject
    msg.set_content(
        "\n".join(
            [
                "New Schedule Appointment submission from aaiwayindia.in",
                "-" * 56,
                f"Name:       {payload.name}",
                f"Email:      {payload.email}",
                f"Subject:    {payload.subject}",
                f"Submitted:  {ist_time} ({utc_time})",
                f"Client IP:  {client_ip}",
                "",
                "Message:",
                body_text,
            ]
        ),
        subtype="plain",
        charset="utf-8",
    )
    return msg


def _log_dev_submission(
    payload: ContactRequest,
    *,
    cfg: Settings,
    client_ip: str,
    submitted_at: datetime,
) -> None:
    record = {
        "submitted_at": submitted_at.astimezone(timezone.utc).isoformat(),
        "client_ip": client_ip,
        "name": payload.name,
        "email": str(payload.email),
        "subject": payload.subject,
        "message": payload.message,
    }
    cfg.dev_messages_log_path.parent.mkdir(parents=True, exist_ok=True)
    with cfg.dev_messages_log_path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(record, ensure_ascii=False) + "\n")


def send_contact_email(
    payload: ContactRequest,
    *,
    client_ip: str = "unknown",
    cfg: Settings = settings,
) -> DeliveryResult:
    """Deliver a validated contact request via SMTP, or log locally in dev when SMTP is disabled."""
    submitted_at = datetime.now(timezone.utc)

    if not cfg.smtp_enabled:
        if cfg.is_production:
            logger.error("Contact submission blocked: SMTP_ENABLED is false in production.")
            raise EmailDeliveryError("Email delivery is not configured on this server.")
        _log_dev_submission(payload, cfg=cfg, client_ip=client_ip, submitted_at=submitted_at)
        logger.info("SMTP disabled (development): logged appointment request to %s", cfg.dev_messages_log_path.name)
        return DeliveryResult(
            delivered=False,
            detail="Your appointment request has been recorded (development mode — SMTP disabled).",
        )

    email_msg = _build_email_message(
        payload,
        cfg=cfg,
        client_ip=client_ip,
        submitted_at=submitted_at,
    )
    tls_context = ssl.create_default_context()

    try:
        if cfg.smtp_use_ssl:
            with smtplib.SMTP_SSL(
                cfg.smtp_host,
                cfg.smtp_port,
                timeout=SMTP_TIMEOUT_SECONDS,
                context=tls_context,
            ) as smtp:
                smtp.login(cfg.smtp_username, cfg.smtp_password)
                smtp.send_message(email_msg)
        else:
            with smtplib.SMTP(
                cfg.smtp_host,
                cfg.smtp_port,
                timeout=SMTP_TIMEOUT_SECONDS,
            ) as smtp:
                smtp.ehlo()
                if cfg.smtp_use_tls:
                    smtp.starttls(context=tls_context)
                    smtp.ehlo()
                smtp.login(cfg.smtp_username, cfg.smtp_password)
                smtp.send_message(email_msg)
    except smtplib.SMTPAuthenticationError as exc:
        logger.error("SMTP authentication failed for host %s", cfg.smtp_host)
        raise EmailDeliveryError("Email service authentication failed. Please try again later.") from exc
    except (smtplib.SMTPException, OSError) as exc:
        logger.error("SMTP delivery error via %s:%s (%s)", cfg.smtp_host, cfg.smtp_port, type(exc).__name__)
        raise EmailDeliveryError("Could not send your message right now. Please try again later.") from exc

    return DeliveryResult(
        delivered=True,
        detail="Thank you. Your appointment request has been sent to AAIWay India.",
    )