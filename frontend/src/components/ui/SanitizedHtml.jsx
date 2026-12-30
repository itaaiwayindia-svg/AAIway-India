import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { hasDevanagari } from "../../data/siteContent";
import styles from "./SanitizedHtml.module.css";

// Map legacy internal paths inside migrated HTML directly to SPA routes.
const LEGACY_PATH_MAP = {
  "/services": "/events",
  "/services-2": "/what-we-do",
  "/about-2": "/about",
  "/blog-2": "/blog",
  "/contact-2": "/contact",
  "/our-work": "/events/2020",
  "/happython-2026-empowering-youth-to-build-nutrition-led-startups-for-a-healthier-society":
    "/events/2026",
  "/terms-conditions": "/terms",
  "/refund-cancellation-policy": "/refund-policy",
};

function resolveInternalPath(href) {
  if (!href || typeof href !== "string") {
    return null;
  }
  const trimmed = href.trim();
  if (
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return null;
  }

  let pathname = null;
  if (trimmed.startsWith("/")) {
    pathname = trimmed;
  } else {
    try {
      const url = new URL(trimmed);
      if (
        url.hostname === "aaiwayindia.in" ||
        url.hostname === "www.aaiwayindia.in" ||
        url.hostname === window.location.hostname
      ) {
        pathname = url.pathname + url.search + url.hash;
      }
    } catch {
      return null;
    }
  }

  if (!pathname) {
    return null;
  }

  const normalized = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  if (LEGACY_PATH_MAP[normalized]) {
    return LEGACY_PATH_MAP[normalized];
  }

  const yearMatch = normalized.match(/^\/happython-(201[89]|202[0-7])$/);
  if (yearMatch) {
    return `/events/${yearMatch[1]}`;
  }

  return pathname;
}

export function SanitizedHtml({
  html = "",
  lang,
  wide = false,
  className = "",
  onImageClick,
}) {
  const navigate = useNavigate();

  const resolvedLang = useMemo(() => {
    if (lang) {
      return lang;
    }
    return hasDevanagari(html) ? "hi" : "en";
  }, [html, lang]);

  if (!html || typeof html !== "string" || !html.trim()) {
    return null;
  }

  const handleClick = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const img = target.closest("img");
    if (img && typeof onImageClick === "function") {
      event.preventDefault();
      onImageClick({
        src: img.getAttribute("src") || "",
        alt: img.getAttribute("alt") || "AAIWay India",
        caption: img.getAttribute("alt") || "",
      });
      return;
    }

    const anchor = target.closest("a");
    if (!anchor) {
      return;
    }
    const href = anchor.getAttribute("href");
    const internalRoute = resolveInternalPath(href);
    if (
      internalRoute &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      navigate(internalRoute);
    }
  };

  return (
    <div
      lang={resolvedLang}
      className={[
        "prose",
        styles.root,
        wide ? styles.wide : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default SanitizedHtml;