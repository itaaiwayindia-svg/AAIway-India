"""FastAPI backend for AAIWay India: sanitised content API, 301 redirects, and contact form."""

from __future__ import annotations

import json
import logging
import re
import sys
import threading
import time
from collections import deque
from pathlib import Path
from typing import Any

# Ensure sibling modules (config, schemas, email_service) import cleanly whether
# launched from the project root or from inside backend/.
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi import FastAPI, HTTPException, Request, Response, status
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse

from config import settings
from email_service import EmailDeliveryError, send_contact_email
from schemas import ContactRequest, ContactResponse, HealthResponse

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("aaiway.api")

# Legacy WordPress path -> new canonical route (server-side 301).
STATIC_REDIRECTS: dict[str, str] = {
    "/services": "/events",
    "/services-2": "/what-we-do",
    "/about-2": "/about",
    "/blog-2": "/blog",
    "/contact-2": "/contact",
    "/our-work": "/events/2020",
    "/happython-2026-empowering-youth-to-build-nutrition-led-startups-for-a-healthier-society": "/events/2026",
    "/terms-conditions": "/terms",
    "/refund-cancellation-policy": "/refund-policy",
}

HAPPYTHON_YEAR_RE = re.compile(r"^/happython-(201[89]|202[0-7])$")
DATED_POST_RE = re.compile(r"^/\d{4}/\d{2}(?:/\d{2})?/([^/]+)$")


class SiteDataStore:
    """Thread-safe reader for backend/data/site.json with mtime-based reload."""

    def __init__(self, path: Path) -> None:
        self._path = path
        self._lock = threading.Lock()
        self._mtime_ns: int = -1
        self._data: dict[str, Any] | None = None
        self._pages_by_slug: dict[str, dict[str, Any]] = {}
        self._posts_by_slug: dict[str, dict[str, Any]] = {}

    def _reload_if_needed(self) -> dict[str, Any]:
        if not self._path.is_file():
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Site content not found. Run migration/migrate.py first.",
            )
        stat = self._path.stat()
        cached = self._data
        if cached is not None and stat.st_mtime_ns == self._mtime_ns:
            return cached

        with self._lock:
            stat = self._path.stat()
            cached = self._data
            if cached is not None and stat.st_mtime_ns == self._mtime_ns:
                return cached
            loaded = json.loads(self._path.read_text(encoding="utf-8"))
            if not isinstance(loaded, dict):
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Invalid site.json format.",
                )
            parsed: dict[str, Any] = loaded
            self._pages_by_slug = {
                str(p["slug"]): p for p in parsed.get("pages", []) if "slug" in p
            }
            self._posts_by_slug = {
                str(p["slug"]): p for p in parsed.get("posts", []) if "slug" in p
            }
            self._data = parsed
            self._mtime_ns = stat.st_mtime_ns
            return parsed

    def get_all(self) -> dict[str, Any]:
        return self._reload_if_needed()

    def get_page(self, slug: str) -> dict[str, Any] | None:
        self._reload_if_needed()
        return self._pages_by_slug.get(slug)

    def get_post(self, slug: str) -> dict[str, Any] | None:
        self._reload_if_needed()
        return self._posts_by_slug.get(slug)

    def post_slugs(self) -> set[str]:
        try:
            self._reload_if_needed()
        except HTTPException:
            return set()
        return set(self._posts_by_slug.keys())


class SlidingWindowRateLimiter:
    """In-memory sliding-window rate limiter keyed by client IP."""

    def __init__(self, max_requests: int, window_seconds: int, max_tracked_ips: int = 10_000) -> None:
        self._max_requests = max_requests
        self._window = window_seconds
        self._max_tracked_ips = max_tracked_ips
        self._lock = threading.Lock()
        self._buckets: dict[str, deque[float]] = {}

    def check(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self._window
        with self._lock:
            if len(self._buckets) > self._max_tracked_ips:
                stale = [
                    ip for ip, timestamps in self._buckets.items()
                    if not timestamps or timestamps[-1] <= cutoff
                ]
                for ip in stale:
                    del self._buckets[ip]

            bucket = self._buckets.setdefault(key, deque())
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= self._max_requests:
                retry_after = max(1, int(self._window - (now - bucket[0])) + 1)
                return False, retry_after

            bucket.append(now)
            return True, 0


site_store = SiteDataStore(settings.site_data_path)
contact_limiter = SlidingWindowRateLimiter(
    max_requests=settings.contact_rate_limit_max,
    window_seconds=settings.contact_rate_limit_window_seconds,
)


def get_client_ip(request: Request) -> str:
    if settings.trust_proxy_headers:
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded:
            first_ip = forwarded.split(",")[0].strip()
            if first_ip:
                return first_ip
        real_ip = request.headers.get("x-real-ip", "").strip()
        if real_ip:
            return real_ip
    return request.client.host if request.client else "unknown"


def resolve_legacy_redirect(path: str) -> str | None:
    """Return the canonical destination for any legacy WordPress URL, else None."""
    normalized = path.rstrip("/").lower() or "/"
    if normalized == "/" or normalized.startswith("/api/"):
        return None

    if normalized in STATIC_REDIRECTS:
        return STATIC_REDIRECTS[normalized]

    year_match = HAPPYTHON_YEAR_RE.match(normalized)
    if year_match:
        return f"/events/{year_match.group(1)}"

    post_slugs = site_store.post_slugs()

    # Direct old post URL: /<post-slug>/ -> /blog/<post-slug>
    candidate_slug = normalized.lstrip("/")
    if "/" not in candidate_slug and candidate_slug in post_slugs:
        return f"/blog/{candidate_slug}"

    # WordPress date-prefixed post URL: /YYYY/MM/<post-slug>/ -> /blog/<post-slug>
    dated_match = DATED_POST_RE.match(normalized)
    if dated_match and dated_match.group(1) in post_slugs:
        return f"/blog/{dated_match.group(1)}"

    return None


app = FastAPI(
    title="AAIWay India API",
    version="2.0.0",
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
    openapi_url=None if settings.is_production else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.allowed_origins),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.middleware("http")
async def legacy_redirects_middleware(request: Request, call_next: Any) -> Response:
    if request.method in {"GET", "HEAD"}:
        target = resolve_legacy_redirect(request.url.path)
        if target is not None:
            return RedirectResponse(
                url=target,
                status_code=status.HTTP_301_MOVED_PERMANENTLY,
            )
    return await call_next(request)


@app.middleware("http")
async def security_headers_middleware(request: Request, call_next: Any) -> Response:
    response: Response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault(
        "Permissions-Policy",
        "camera=(), microphone=(), geolocation=(), payment=()",
    )
    if settings.is_production:
        response.headers.setdefault(
            "Strict-Transport-Security",
            "max-age=31536000; includeSubDomains",
        )
    return response


@app.get("/api/health", response_model=HealthResponse)
def health() -> HealthResponse:
    data = site_store.get_all()
    return HealthResponse(
        status="ok",
        env=settings.app_env,
        pages_count=len(data.get("pages", [])),
        posts_count=len(data.get("posts", [])),
    )


@app.get("/api/content")
def get_content() -> dict[str, Any]:
    return site_store.get_all()


@app.get("/api/pages/{slug}")
def get_page(slug: str) -> dict[str, Any]:
    page = site_store.get_page(slug.strip().lower())
    if page is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found.")
    return page


@app.get("/api/posts")
def list_posts() -> list[dict[str, Any]]:
    data = site_store.get_all()
    return [
        {
            "slug": p["slug"],
            "path": p["path"],
            "title": p["title"],
            "lang": p.get("lang", "en"),
            "date": p.get("date", ""),
            "excerpt": p.get("excerpt", ""),
            "featured_image": p.get("featured_image", ""),
        }
        for p in data.get("posts", [])
    ]


@app.get("/api/posts/{slug}")
def get_post(slug: str) -> dict[str, Any]:
    post = site_store.get_post(slug.strip().lower())
    if post is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found.")
    return post


@app.post("/api/contact", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
async def submit_contact(payload: ContactRequest, request: Request) -> ContactResponse | JSONResponse:
    # Honeypot check: bots that fill the hidden "website" field get a quiet 201 with no email sent.
    if payload.website:
        logger.warning("Blocked contact submission via honeypot from %s", get_client_ip(request))
        return ContactResponse(
            ok=True,
            message="Thank you. Your appointment request has been received.",
            delivered=False,
        )

    client_ip = get_client_ip(request)
    allowed, retry_after = contact_limiter.check(client_ip)
    if not allowed:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={
                "detail": f"Too many requests. Please wait {retry_after} seconds before trying again."
            },
            headers={"Retry-After": str(retry_after)},
        )

    try:
        result = await run_in_threadpool(
            send_contact_email,
            payload,
            client_ip=client_ip,
        )
    except EmailDeliveryError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    return ContactResponse(
        ok=True,
        message=result.detail,
        delivered=result.delivered,
    )


def _resolve_dist_file(full_path: str) -> Path | None:
    dist_root = settings.frontend_dist_dir.resolve()
    if not dist_root.is_dir():
        return None
    cleaned = full_path.lstrip("/")
    if not cleaned:
        index_file = dist_root / "index.html"
        return index_file if index_file.is_file() else None
    candidate = (dist_root / cleaned).resolve()
    try:
        candidate.relative_to(dist_root)
    except ValueError:
        return None
    if candidate.is_file():
        return candidate
    return None


@app.get("/{full_path:path}", include_in_schema=False)
def serve_spa(full_path: str) -> Response:
    if full_path.startswith("api/") or full_path == "api":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Endpoint not found.")

    dist_root = settings.frontend_dist_dir.resolve()
    if not dist_root.is_dir():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Frontend build not found. Run Vite dev server or `npm run build` in frontend/.",
        )

    asset = _resolve_dist_file(full_path)
    if asset is not None:
        return FileResponse(asset)

    # Missing file with an explicit asset extension should 404 rather than returning index.html.
    last_segment = full_path.rsplit("/", 1)[-1]
    if "." in last_segment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found.")

    index_file = dist_root / "index.html"
    if not index_file.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="index.html not found.")
    return FileResponse(index_file)