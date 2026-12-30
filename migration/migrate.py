"""Secure offline-first migration & sanitisation script for AAIWay India.

Default mode (SAFE — recommended because the legacy site was compromised):
    python migration/migrate.py --from-local

Optional live mode (only run if you intentionally want to re-fetch):
    python migration/migrate.py --fetch-live

Outputs:
    backend/data/site.json
    migration/migration_report.json
"""

from __future__ import annotations

import argparse
import hashlib
import ipaddress
import json
import re
import socket
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import unquote, urljoin, urlparse

import requests
from bs4 import BeautifulSoup, Comment, Tag

PROJECT_ROOT = Path(__file__).resolve().parent.parent
LOCAL_SITE_JSON = PROJECT_ROOT / "backend" / "site.json"
OUTPUT_DATA_DIR = PROJECT_ROOT / "backend" / "data"
OUTPUT_JSON = OUTPUT_DATA_DIR / "site.json"
REPORT_JSON = PROJECT_ROOT / "migration" / "migration_report.json"
MEDIA_DIR = PROJECT_ROOT / "frontend" / "public" / "media"

BASE_URL = "https://aaiwayindia.in"
USER_AGENT = "AAIWayIndia-Migration/2.0"

ALLOWED_DOMAINS: set[str] = {
    "aaiwayindia.in",
    "ayeg.in",
    "ayeg.thesamay.in",
    "almanet.in",
    "kalasangrah.in",
    "samanvaya.org.in",
    "acuitology.com",
    "docs.google.com",
    "forms.gle",
}

# Strict allowlist for outbound HTTP fetches in --fetch-live mode (SSRF protection).
FETCH_ALLOWED_DOMAINS: set[str] = {
    "aaiwayindia.in",
    "ayeg.in",
    "ayeg.thesamay.in",
}

PLESK_HOST = "sad-chatterjee.87-106-235-29.plesk.page"

REQUIRED_GALLERY_FILES: tuple[str, ...] = (
    "blog-1.jpg",
    "blog-6.jpg",
    "blog-11.jpg",
    "blog-14.jpg",
    "blog-16.jpg",
    "blog-17.jpg",
)
REQUIRED_GALLERY_BASE = "http://ayeg.thesamay.in/wp-content/uploads/2020/11/"

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_RESPONSE_BYTES = 5 * 1024 * 1024  # 5 MB
REQUEST_TIMEOUT = 25
MAX_REDIRECTS = 5

ALLOWED_TAGS: set[str] = {
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "p",
    "ul",
    "ol",
    "li",
    "a",
    "img",
    "strong",
    "b",
    "em",
    "i",
    "br",
    "table",
    "thead",
    "tbody",
    "tr",
    "td",
    "th",
    "blockquote",
    "hr",
}

DROP_TAGS: set[str] = {
    "script",
    "style",
    "noscript",
    "iframe",
    "object",
    "embed",
    "applet",
    "form",
    "input",
    "button",
    "textarea",
    "select",
    "option",
    "meta",
    "link",
    "base",
    "svg",
    "math",
    "template",
    "canvas",
    "video",
    "audio",
    "source",
}

HIDDEN_STYLE_RE = re.compile(
    r"(?:"
    r"display\s*:\s*none|"
    r"visibility\s*:\s*hidden|"
    r"opacity\s*:\s*0(?:\.0+)?(?:\s*;|$)|"
    r"font-size\s*:\s*0(?:px|em|rem|%)?(?:\s*;|$)|"
    r"left\s*:\s*-\d{3,}px|"
    r"text-indent\s*:\s*-\d{3,}px"
    r")",
    re.IGNORECASE,
)

# Maps legacy WordPress slugs to clean React Router paths.
ROUTE_MAP: dict[str, str] = {
    "home": "/",
    "about-2": "/about",
    "services": "/events",
    "services-2": "/what-we-do",
    "blog-2": "/blog",
    "contact-2": "/contact",
    "our-work": "/events/2020",
    "happython-2018": "/events/2018",
    "happython-2019": "/events/2019",
    "happython-2020": "/events/2020",
    "happython-2021": "/events/2021",
    "happython-2022": "/events/2022",
    "happython-2023": "/events/2023",
    "happython-2024": "/events/2024",
    "happython-2025": "/events/2025",
    "happython-2026-empowering-youth-to-build-nutrition-led-startups-for-a-healthier-society": "/events/2026",
    "happython-2027": "/events/2027",
    "terms-conditions": "/terms",
    "refund-cancellation-policy": "/refund-policy",
    "privacy-policy": "/privacy-policy",
}

# Pages intentionally excluded from saved output (logged in report).
SKIP_PAGE_SLUGS: dict[str, str] = {
    "sample-page": "Default WordPress demo page",
    "sample-page-2": "Default WordPress demo page",
    "create-your-website-with-blocks": "Placeholder stub page with spam",
    "about": "Superseded by about-2 (complete About + Team page)",
    "contact": "Broken raw WPForms JSON blob; superseded by contact-2",
    "blog": "Empty stub; superseded by blog-2",
    "blog-2": "Paginated listing page; rebuilt natively at /blog",
    "blog-2-page-2": "Paginated listing page; rebuilt natively at /blog",
    "services": "Empty Events stub; rebuilt natively at /events",
    "registration-happython-2021": "Mostly empty legacy registration stub",
}

ARCHIVE_SLUG_RE = re.compile(r"^\d{4}-\d{2}$")
DATE_RE = re.compile(
    r"\b(?:January|February|March|April|May|June|July|August|September|October|November|December)"
    r"\s+\d{1,2},\s+\d{4}\b"
)
MAILTO_RE = re.compile(r"^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$", re.IGNORECASE)
TEL_RE = re.compile(r"^tel:\+?[\d\s\-()]{7,20}$", re.IGNORECASE)
DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")
RESIZED_SUFFIX_RE = re.compile(r"-\d+x\d+(?=\.[^.]+$)")

REVIEW_UNWRAP_DOMAINS: set[str] = {
    "aiaiindia.com",
    "harpersbazaar.com",
    "aaiwayindia.com",
    "linkedin.com",
}
WP_SYSTEM_DOMAINS: set[str] = {
    "wordpress.org",
    "bizbergthemes.com",
    "ccreadysites.cyberchimps.com",
}
WP_SYSTEM_PATH_RE = re.compile(r"/(?:wp-admin|wp-login|author|category|tag|feed)(?:/|$)", re.I)

CONTENT_FLAGS: list[tuple[str, str]] = [
    ("[Insert 80G Number]", "Unfilled 80G tax-exemption placeholder"),
    ("Retain the applicable sentence", "Unpublished editorial draft note"),
    ("aiaiindia.com", "Wrong third-party domain reference"),
    ("aaiwayindia.com", "Mentions .com instead of .in"),
    ("yVmdaUa86RLDv8f79", "Alternate Happython 2025 form URL (differs from event page)"),
    ("Pavx8v9YkG7sAPch8", "Happython 2025 event page form URL"),
    ("admin@ayeg.com", "Verify mentor email address"),
    ("Work-Fit", "Third-party brand name inside 2020 blog post"),
    ("Nancy’s story", "Orphaned reference inside 2020 blog post"),
    ("Nancy's story", "Orphaned reference inside 2020 blog post"),
]

JUNK_MEDIA_NAMES: tuple[str, ...] = (
    "loading.gif",
    "default.png",
    "startup-white-1.png",
    "testi-business",
    "bus-testi",
    "bus-portfolio10",
    "busi-blog",
)


def normalize_host(hostname: str) -> str:
    host = hostname.strip().lower().rstrip(".")
    return host[4:] if host.startswith("www.") else host


def is_in_domain_set(hostname: str, domains: set[str]) -> bool:
    return normalize_host(hostname) in domains


def detect_image_format(data: bytes) -> str | None:
    if len(data) < 12:
        return None
    if data.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith((b"GIF87a", b"GIF89a")):
        return "gif"
    if data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return "webp"
    return None


def is_public_ip_for_host(hostname: str) -> bool:
    try:
        infos = socket.getaddrinfo(hostname, None, type=socket.SOCK_STREAM)
    except socket.gaierror:
        return False
    if not infos:
        return False
    for info in infos:
        ip_str = info[4][0]
        try:
            ip = ipaddress.ip_address(ip_str)
        except ValueError:
            return False
        if not ip.is_global:
            return False
    return True


def safe_get(
    session: requests.Session,
    url: str,
    *,
    max_bytes: int,
    allow_domains: set[str] = FETCH_ALLOWED_DOMAINS,
) -> requests.Response | None:
    """GET with strict domain allowlist, public-IP check, redirect checks, and byte cap."""
    current = url
    for _ in range(MAX_REDIRECTS + 1):
        parsed = urlparse(current)
        if parsed.scheme not in {"http", "https"} or not parsed.hostname:
            return None
        if not is_in_domain_set(parsed.hostname, allow_domains):
            return None
        if not is_public_ip_for_host(parsed.hostname):
            return None

        try:
            resp = session.get(
                current,
                timeout=REQUEST_TIMEOUT,
                allow_redirects=False,
                stream=True,
            )
        except requests.RequestException:
            return None

        if resp.status_code in {301, 302, 303, 307, 308}:
            location = resp.headers.get("Location")
            resp.close()
            if not location:
                return None
            current = urljoin(current, location)
            continue

        if resp.status_code != 200:
            resp.close()
            return None

        chunks: list[bytes] = []
        total = 0
        for chunk in resp.iter_content(chunk_size=32768):
            total += len(chunk)
            if total > max_bytes:
                resp.close()
                return None
            chunks.append(chunk)
        resp._content = b"".join(chunks)  # type: ignore[attr-defined]
        return resp
    return None


def safe_filename(raw_name: str, data: bytes) -> str:
    cleaned = re.sub(r"[^\w.-]", "_", unquote(raw_name)).strip("._")[-60:]
    if not cleaned:
        cleaned = "image.bin"
    digest = hashlib.sha256(data).hexdigest()[:8]
    return f"{digest}-{cleaned}"


def resolve_existing_local_media(src: str) -> tuple[str, Path] | None:
    if not src.startswith("/media/"):
        return None
    filename = src.removeprefix("/media/")
    if not filename or "/" in filename or "\\" in filename or ".." in filename:
        return None
    candidate = (MEDIA_DIR / filename).resolve()
    media_root = MEDIA_DIR.resolve()
    if candidate.parent != media_root or not candidate.is_file():
        return None
    return f"/media/{filename}", candidate


class MigrationAudit:
    def __init__(self, mode: str) -> None:
        self.mode = mode
        self.pages_saved: list[dict[str, Any]] = []
        self.pages_skipped: list[dict[str, str]] = []
        self.images_saved: list[str] = []
        self.images_verified: int = 0
        self.images_invalid: list[dict[str, str]] = []
        self.failures: list[dict[str, str]] = []
        self.links_removed: list[dict[str, str]] = []
        self.comments_removed: int = 0
        self.tags_dropped: dict[str, int] = {}
        self.hidden_blocks_removed: int = 0
        self.content_flags: list[dict[str, str]] = []
        self.allowed_external_links: dict[str, dict[str, str]] = {}

    def record_dropped_tag(self, tag_name: str) -> None:
        self.tags_dropped[tag_name] = self.tags_dropped.get(tag_name, 0) + 1

    def record_removed_link(self, page_slug: str, href: str, text: str, reason: str) -> None:
        self.links_removed.append(
            {
                "page": page_slug,
                "href": href[:300],
                "text": text[:120],
                "reason": reason,
            }
        )

    def to_dict(self, *, gallery_count: int, required_gallery_status: dict[str, str]) -> dict[str, Any]:
        return {
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "mode": self.mode,
            "summary": {
                "pages_saved": len(self.pages_saved),
                "posts_saved": sum(1 for p in self.pages_saved if p["post"]),
                "pages_skipped": len(self.pages_skipped),
                "images_saved_or_downloaded": len(self.images_saved),
                "images_verified_on_disk": self.images_verified,
                "images_invalid": len(self.images_invalid),
                "gallery_entries": gallery_count,
                "failures": len(self.failures),
                "links_removed": len(self.links_removed),
                "comments_removed": self.comments_removed,
                "hidden_blocks_removed": self.hidden_blocks_removed,
                "content_flags": len(self.content_flags),
            },
            "required_gallery_status": required_gallery_status,
            "pages_saved": self.pages_saved,
            "pages_skipped": self.pages_skipped,
            "tags_dropped": self.tags_dropped,
            "content_flags": self.content_flags,
            "images_invalid": self.images_invalid,
            "failures": self.failures,
            "links_removed": self.links_removed,
            "allowed_external_links": sorted(
                self.allowed_external_links.values(), key=lambda x: x["url"]
            ),
        }


def resolve_or_download_image(
    src: str,
    *,
    page_url: str,
    mode: str,
    session: requests.Session | None,
    cache: dict[str, str],
    audit: MigrationAudit,
) -> str:
    if not src or src.strip().lower().startswith("data:"):
        return ""
    if src in cache:
        return cache[src]

    local_hit = resolve_existing_local_media(src)
    if local_hit is not None:
        web_path, disk_path = local_hit
        try:
            raw = disk_path.read_bytes()
        except OSError as exc:
            audit.failures.append({"url": src, "reason": f"read_error: {exc}"})
            cache[src] = ""
            return ""
        fmt = detect_image_format(raw)
        if fmt is None:
            audit.images_invalid.append({"path": web_path, "reason": "invalid_magic_bytes"})
            cache[src] = ""
            return ""
        cache[src] = web_path
        if web_path not in audit.images_saved:
            audit.images_saved.append(web_path)
        return web_path

    if mode != "fetch-live" or session is None:
        audit.failures.append({"url": src, "reason": "not_found_locally_offline_mode"})
        cache[src] = ""
        return ""

    full_url = urljoin(page_url, src)
    parsed = urlparse(full_url)
    candidates = [full_url]
    if parsed.path.startswith("/wp-content/uploads/"):
        alt = urljoin(BASE_URL + "/", parsed.path.lstrip("/"))
        candidates.append(alt)
        candidates.append(RESIZED_SUFFIX_RE.sub("", alt))

    for candidate in dict.fromkeys(candidates):
        resp = safe_get(session, candidate, max_bytes=MAX_IMAGE_BYTES)
        if resp is None:
            continue
        raw = resp.content
        fmt = detect_image_format(raw)
        if fmt is None:
            audit.images_invalid.append({"path": candidate, "reason": "invalid_magic_bytes_remote"})
            continue
        MEDIA_DIR.mkdir(parents=True, exist_ok=True)
        fname = safe_filename(parsed.path.split("/")[-1], raw)
        dest = (MEDIA_DIR / fname).resolve()
        if dest.parent != MEDIA_DIR.resolve():
            continue
        dest.write_bytes(raw)
        web_path = f"/media/{fname}"
        cache[src] = web_path
        if web_path not in audit.images_saved:
            audit.images_saved.append(web_path)
        return web_path

    audit.failures.append({"url": full_url, "reason": "download_failed_or_blocked"})
    cache[src] = ""
    return ""


def rewrite_link(
    href: str,
    anchor_text: str,
    *,
    page_slug: str,
    page_url: str,
    is_post_slugs: set[str],
    audit: MigrationAudit,
) -> tuple[str, str]:
    """Returns (action, new_href). Action is 'keep', 'unwrap', or 'decompose'."""
    raw = href.strip()
    low = raw.lower()

    if not raw or low.startswith(("javascript:", "vbscript:", "data:")):
        audit.record_removed_link(page_slug, raw, anchor_text, "dangerous_or_empty_scheme")
        return "decompose", ""

    if low.startswith("mailto:"):
        if MAILTO_RE.match(raw):
            return "keep", raw
        audit.record_removed_link(page_slug, raw, anchor_text, "invalid_mailto")
        return "unwrap", ""

    if low.startswith("tel:"):
        if TEL_RE.match(raw):
            return "keep", raw
        audit.record_removed_link(page_slug, raw, anchor_text, "invalid_tel")
        return "unwrap", ""

    # Legacy hash links produced by old sync.py: "#/p/<slug>"
    if raw.startswith("#/p/"):
        target_slug = raw.removeprefix("#/p/").strip("/")
        if target_slug in ROUTE_MAP:
            return "keep", ROUTE_MAP[target_slug]
        if target_slug in is_post_slugs:
            return "keep", f"/blog/{target_slug}"
        if ARCHIVE_SLUG_RE.match(target_slug):
            return "unwrap", ""
        audit.record_removed_link(page_slug, raw, anchor_text, "unresolved_legacy_hash_link")
        return "unwrap", ""

    if raw.startswith("#"):
        return "keep", raw

    full = urljoin(page_url, raw)
    parsed = urlparse(full)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        audit.record_removed_link(page_slug, raw, anchor_text, "unsupported_scheme")
        return "decompose", ""

    host = normalize_host(parsed.hostname)

    if host == PLESK_HOST:
        audit.record_removed_link(page_slug, full, anchor_text, "temporary_plesk_link")
        return "unwrap", ""

    if host in WP_SYSTEM_DOMAINS:
        audit.record_removed_link(page_slug, full, anchor_text, "wp_theme_or_system_link")
        return "decompose", ""

    if host == "aaiwayindia.in":
        path_slug = parsed.path.strip("/")
        if WP_SYSTEM_PATH_RE.search(parsed.path):
            audit.record_removed_link(page_slug, full, anchor_text, "wp_system_path")
            return "decompose", ""
        if not path_slug:
            return "keep", "/"
        if path_slug in ROUTE_MAP:
            return "keep", ROUTE_MAP[path_slug]
        if path_slug in is_post_slugs:
            return "keep", f"/blog/{path_slug}"
        audit.record_removed_link(page_slug, full, anchor_text, "unmapped_internal_link")
        return "unwrap", ""

    if host in REVIEW_UNWRAP_DOMAINS:
        audit.record_removed_link(page_slug, full, anchor_text, "disallowed_external_review_needed")
        return "unwrap", ""

    if host in ALLOWED_DOMAINS:
        audit.allowed_external_links.setdefault(
            full, {"url": full, "label": anchor_text[:80] or host, "domain": host}
        )
        return "keep", full

    # Anything outside the strict allowlist (including injected escort spam) is fully removed.
    audit.record_removed_link(page_slug, full, anchor_text, "removed_untrusted_spam_or_external")
    return "decompose", ""


def sanitize_html(
    raw_html: str,
    *,
    page_slug: str,
    page_url: str,
    mode: str,
    session: requests.Session | None,
    is_post_slugs: set[str],
    image_cache: dict[str, str],
    audit: MigrationAudit,
) -> tuple[str, list[str], str]:
    soup = BeautifulSoup(raw_html, "html.parser")

    # 1. Strip all HTML comments (removes TgQPHd / qkimaf / theme comment artifacts).
    for comment in list(soup.find_all(string=lambda text: isinstance(text, Comment))):
        comment.extract()
        audit.comments_removed += 1

    # 2. Remove dangerous / executable / embedded elements completely.
    for tag in list(soup.find_all(DROP_TAGS)):
        if tag.decomposed or tag.parent is None:
            continue
        audit.record_dropped_tag(tag.name)
        tag.decompose()

    # 3. Remove hidden blocks (checked before stripping style attributes).
    for tag in list(soup.find_all(True)):
        if not isinstance(tag, Tag) or tag.decomposed or tag.parent is None:
            continue
        style_attr = str(tag.attrs.get("style", ""))
        is_hidden = (
            tag.has_attr("hidden")
            or str(tag.attrs.get("aria-hidden", "")).lower() == "true"
            or (style_attr and bool(HIDDEN_STYLE_RE.search(style_attr)))
        )
        if is_hidden:
            audit.hidden_blocks_removed += 1
            tag.decompose()

    # 4. Walk remaining elements with strict tag & attribute allowlists.
    found_images: list[str] = []
    for tag in list(soup.find_all(True)):
        if not isinstance(tag, Tag) or tag.decomposed or tag.parent is None:
            continue

        if tag.name not in ALLOWED_TAGS:
            tag.unwrap()
            continue

        orig_attrs = dict(tag.attrs)
        tag.attrs = {}

        if tag.name == "img":
            src = str(
                orig_attrs.get("data-src")
                or orig_attrs.get("data-lazy-src")
                or orig_attrs.get("src")
                or ""
            ).strip()
            resolved = resolve_or_download_image(
                src,
                page_url=page_url,
                mode=mode,
                session=session,
                cache=image_cache,
                audit=audit,
            )
            if not resolved:
                tag.decompose()
                continue
            alt = str(orig_attrs.get("alt", "")).strip()
            tag.attrs = {"src": resolved, "alt": alt, "loading": "lazy"}
            if resolved not in found_images:
                found_images.append(resolved)

        elif tag.name == "a":
            href = str(orig_attrs.get("href", "")).strip()
            text = tag.get_text(" ", strip=True)
            action, new_href = rewrite_link(
                href,
                text,
                page_slug=page_slug,
                page_url=page_url,
                is_post_slugs=is_post_slugs,
                audit=audit,
            )
            if action == "decompose":
                tag.decompose()
                continue
            if action == "unwrap":
                tag.unwrap()
                continue
            tag.attrs = {"href": new_href}
            if new_href.startswith(("http://", "https://")):
                tag.attrs["target"] = "_blank"
                tag.attrs["rel"] = "noopener noreferrer"
            if not text and not tag.find("img"):
                tag.decompose()

        elif tag.name in {"td", "th"}:
            for span_attr in ("colspan", "rowspan"):
                val = str(orig_attrs.get(span_attr, "")).strip()
                if val.isdigit():
                    tag.attrs[span_attr] = val

    # 5. Drop empty paragraphs left behind after spam/link stripping.
    for p in list(soup.find_all("p")):
        if not p.find("img") and not p.get_text(strip=True).replace("\xa0", ""):
            p.decompose()

    # 6. Strip redundant leading WP theme heading matching page title artifact only later in UI.
    # Also remove WP comment-reply trailer ("Leave a Reply Cancel reply") without touching prose.
    for h in list(soup.find_all(["h3", "h4"])):
        txt = h.get_text(" ", strip=True).lower()
        if txt.startswith("leave a reply"):
            h.decompose()

    # 7. Flag known content/editorial artifacts (kept verbatim, never silently altered).
    plain_text = soup.get_text(" ", strip=True)
    for needle, note in CONTENT_FLAGS:
        if needle in raw_html or needle in plain_text:
            audit.content_flags.append({"page": page_slug, "match": needle, "note": note})

    cleaned_html = soup.decode_contents().strip()
    return cleaned_html, found_images, plain_text


def extract_excerpt(plain_text: str, title: str, limit: int = 180) -> str:
    text = re.sub(r"\s+", " ", plain_text).strip()
    if title and text.lower().startswith(title.lower()):
        text = text[len(title) :].strip(" :-–—")
    # Remove leading date string in post excerpts.
    text = DATE_RE.sub("", text, count=1).strip()
    if len(text) <= limit:
        return text
    cut = text.rfind(" ", 0, limit)
    return (text[: cut if cut > 40 else limit]).rstrip(" ,.;") + "…"


def detect_language(text: str) -> str:
    if not text:
        return "en"
    dev_chars = len(DEVANAGARI_RE.findall(text))
    return "hi" if dev_chars >= 20 else "en"


def inspect_media_library() -> tuple[list[dict[str, Any]], dict[str, str], int]:
    gallery: list[dict[str, Any]] = []
    required_status: dict[str, str] = {name: "missing" for name in REQUIRED_GALLERY_FILES}
    verified_count = 0

    if not MEDIA_DIR.is_dir():
        return gallery, required_status, verified_count

    for path in sorted(MEDIA_DIR.iterdir()):
        if not path.is_file():
            continue
        raw = path.read_bytes()
        fmt = detect_image_format(raw)
        if fmt is None:
            continue
        verified_count += 1
        name_lower = path.name.lower()
        is_thumb = bool(RESIZED_SUFFIX_RE.search(path.name))
        is_junk = any(marker in name_lower for marker in JUNK_MEDIA_NAMES)

        for req in REQUIRED_GALLERY_FILES:
            if name_lower.endswith(f"-{req}") or name_lower == req:
                required_status[req] = f"/media/{path.name}"

        gallery.append(
            {
                "src": f"/media/{path.name}",
                "filename": path.name,
                "format": fmt,
                "bytes": len(raw),
                "is_thumbnail": is_thumb,
                "is_theme_junk": is_junk,
            }
        )

    return gallery, required_status, verified_count


def fetch_wp_paginated(
    session: requests.Session, endpoint: str, audit: MigrationAudit
) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    page = 1
    while True:
        url = f"{BASE_URL}/wp-json/wp/v2/{endpoint}?per_page=100&page={page}"
        resp = safe_get(session, url, max_bytes=MAX_RESPONSE_BYTES)
        if resp is None:
            if page == 1:
                audit.failures.append({"url": url, "reason": "wp_rest_endpoint_unavailable"})
            break
        try:
            batch = resp.json()
        except ValueError:
            audit.failures.append({"url": url, "reason": "invalid_json"})
            break
        if not isinstance(batch, list) or not batch:
            break
        items.extend(batch)
        total_pages_hdr = resp.headers.get("X-WP-TotalPages", "1")
        total_pages = int(total_pages_hdr) if total_pages_hdr.isdigit() else page
        if page >= total_pages:
            break
        page += 1
    return items


def load_raw_records_live(
    session: requests.Session, audit: MigrationAudit
) -> tuple[list[dict[str, Any]], str]:
    records: list[dict[str, Any]] = []
    seen_slugs: set[str] = set()

    # 1. WordPress REST API pages & posts (paginated).
    for kind, is_post in (("pages", False), ("posts", True)):
        for item in fetch_wp_paginated(session, kind, audit):
            slug = str(item.get("slug") or "").strip() or "home"
            title = BeautifulSoup(
                str(item.get("title", {}).get("rendered", slug)), "html.parser"
            ).get_text(" ", strip=True)
            content_html = str(item.get("content", {}).get("rendered", ""))
            link = str(item.get("link") or f"{BASE_URL}/{slug}/")
            date_iso = str(item.get("date") or "")[:10]
            if urlparse(link).path.strip("/") == "":
                slug = "home"
            records.append(
                {
                    "slug": slug,
                    "title": title,
                    "post": is_post,
                    "html": content_html,
                    "url": link,
                    "date_iso": date_iso,
                }
            )
            seen_slugs.add(slug)

    # 2. Rendered homepage HTML so theme sections (stats, footer) are not missed.
    footer_html = ""
    home_resp = safe_get(session, BASE_URL + "/", max_bytes=MAX_RESPONSE_BYTES)
    if home_resp is not None and "html" in home_resp.headers.get("Content-Type", ""):
        soup = BeautifulSoup(home_resp.text, "html.parser")
        footer_node = (soup.select("footer") or [None])[-1]
        if footer_node is not None:
            footer_html = footer_node.decode_contents()
            footer_node.decompose()
        main_node = soup.select_one("#content") or soup.select_one("main") or soup.body
        if main_node is not None:
            for chrome in main_node.select("#masthead, .skip-link"):
                chrome.decompose()
            home_record = {
                "slug": "home",
                "title": "AAIWAY INDIA",
                "post": False,
                "html": main_node.decode_contents(),
                "url": BASE_URL + "/",
                "date_iso": "",
            }
            records = [r for r in records if r["slug"] != "home"]
            records.insert(0, home_record)

    # 3. Media library (paginated) + required legacy gallery URLs.
    image_cache: dict[str, str] = {}
    for media_item in fetch_wp_paginated(session, "media", audit):
        if media_item.get("media_type") == "image" and media_item.get("source_url"):
            resolve_or_download_image(
                str(media_item["source_url"]),
                page_url=BASE_URL + "/",
                mode="fetch-live",
                session=session,
                cache=image_cache,
                audit=audit,
            )

    for fname in REQUIRED_GALLERY_FILES:
        resolve_or_download_image(
            REQUIRED_GALLERY_BASE + fname,
            page_url=REQUIRED_GALLERY_BASE,
            mode="fetch-live",
            session=session,
            cache=image_cache,
            audit=audit,
        )

    return records, footer_html


def load_raw_records_local(audit: MigrationAudit) -> tuple[list[dict[str, Any]], str]:
    if not LOCAL_SITE_JSON.is_file():
        raise SystemExit(
            f"Local source not found: {LOCAL_SITE_JSON}. "
            "Keep backend/site.json in place or pass --fetch-live."
        )
    raw = json.loads(LOCAL_SITE_JSON.read_text(encoding="utf-8"))
    records: list[dict[str, Any]] = []
    for p in raw.get("pages", []):
        slug = str(p.get("slug") or "").strip()
        records.append(
            {
                "slug": slug,
                "title": str(p.get("title") or slug).strip(),
                "post": bool(p.get("post")),
                "html": str(p.get("html") or ""),
                "url": f"{BASE_URL}/{'' if slug == 'home' else slug + '/'}",
                "date_iso": "",
            }
        )
    return records, str(raw.get("footer") or "")


def main() -> int:
    parser = argparse.ArgumentParser(description="Sanitise and migrate AAIWay India content.")
    mode_group = parser.add_mutually_exclusive_group()
    mode_group.add_argument(
        "--from-local",
        action="store_true",
        help="Offline mode: sanitise backend/site.json and verify frontend/public/media (default).",
    )
    mode_group.add_argument(
        "--fetch-live",
        action="store_true",
        help="Fetch from aaiwayindia.in WordPress REST API + rendered HTML safely.",
    )
    args = parser.parse_args()
    mode = "fetch-live" if args.fetch_live else "from-local"

    audit = MigrationAudit(mode=mode)
    session: requests.Session | None = None
    if mode == "fetch-live":
        session = requests.Session()
        session.headers["User-Agent"] = USER_AGENT
        raw_records, raw_footer = load_raw_records_live(session, audit)
    else:
        raw_records, raw_footer = load_raw_records_local(audit)

    post_slugs = {r["slug"] for r in raw_records if r["post"]}
    image_cache: dict[str, str] = {}

    saved_pages: list[dict[str, Any]] = []
    saved_posts: list[dict[str, Any]] = []

    for rec in raw_records:
        slug = rec["slug"]
        if slug in SKIP_PAGE_SLUGS:
            audit.pages_skipped.append({"slug": slug, "reason": SKIP_PAGE_SLUGS[slug]})
            continue
        if ARCHIVE_SLUG_RE.match(slug):
            audit.pages_skipped.append({"slug": slug, "reason": "WordPress monthly archive page"})
            continue

        cleaned_html, images, plain_text = sanitize_html(
            rec["html"],
            page_slug=slug,
            page_url=rec["url"],
            mode=mode,
            session=session,
            is_post_slugs=post_slugs,
            image_cache=image_cache,
            audit=audit,
        )

        date_match = DATE_RE.search(plain_text)
        date_display = date_match.group(0) if date_match else ""
        lang = detect_language(plain_text)
        route_path = f"/blog/{slug}" if rec["post"] else ROUTE_MAP.get(slug, f"/{slug}")

        entry = {
            "slug": slug,
            "path": route_path,
            "title": rec["title"],
            "post": rec["post"],
            "lang": lang,
            "date": date_display,
            "date_iso": rec["date_iso"],
            "excerpt": extract_excerpt(plain_text, rec["title"]),
            "featured_image": images[0] if images else "",
            "images": images,
            "html": cleaned_html,
        }

        if rec["post"]:
            saved_posts.append(entry)
        else:
            saved_pages.append(entry)

        audit.pages_saved.append(
            {
                "slug": slug,
                "path": route_path,
                "post": rec["post"],
                "lang": lang,
                "images": len(images),
                "chars": len(cleaned_html),
            }
        )

    # Sanitise footer separately for reference (we still render a clean custom Footer).
    sanitised_footer, _, _ = sanitize_html(
        raw_footer,
        page_slug="footer",
        page_url=BASE_URL + "/",
        mode=mode,
        session=session,
        is_post_slugs=post_slugs,
        image_cache=image_cache,
        audit=audit,
    )

    gallery, required_status, verified_count = inspect_media_library()
    audit.images_verified = verified_count

    output_payload = {
        "meta": {
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "source_mode": mode,
            "site_url": BASE_URL,
        },
        "pages": saved_pages,
        "posts": saved_posts,
        "required_gallery": required_status,
        "gallery": gallery,
        "legacy_footer_sanitised": sanitised_footer,
        "allowed_external_links": sorted(
            audit.allowed_external_links.values(), key=lambda x: x["url"]
        ),
    }

    OUTPUT_DATA_DIR.mkdir(parents=True, exist_ok=True)
    REPORT_JSON.parent.mkdir(parents=True, exist_ok=True)

    OUTPUT_JSON.write_text(
        json.dumps(output_payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    REPORT_JSON.write_text(
        json.dumps(
            audit.to_dict(gallery_count=len(gallery), required_gallery_status=required_status),
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"Done ({mode} mode).")
    print(f"  Pages saved:       {len(saved_pages)}")
    print(f"  Blog posts saved:  {len(saved_posts)}")
    print(f"  Pages skipped:     {len(audit.pages_skipped)}")
    print(f"  Images verified:   {verified_count}")
    print(f"  Links removed:     {len(audit.links_removed)}")
    print(f"  Comments stripped: {audit.comments_removed}")
    print(f"  Content flags:     {len(audit.content_flags)}")
    print(f"  Failures:          {len(audit.failures)}")
    print(f"  Wrote: {OUTPUT_JSON.relative_to(PROJECT_ROOT)}")
    print(f"  Wrote: {REPORT_JSON.relative_to(PROJECT_ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())