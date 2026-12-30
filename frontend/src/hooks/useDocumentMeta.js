import { useEffect } from "react";

const SITE_NAME = "AAIWay India";
const SITE_ORIGIN = "https://aaiwayindia.in";
const DEFAULT_TITLE = "AAIWay India — Happython 2027: Healthy Living";
const DEFAULT_DESCRIPTION =
  "AAIWay India and AAIWay Young Entrepreneurs Group (AYEG), Indore — empowering communities through innovation, youth mentorship, and Happython 2027: Healthy Living.";

function upsertMeta(selector, attributes, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    for (const [key, value] of Object.entries(attributes)) {
      element.setAttribute(key, value);
    }
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function useDocumentMeta({ title, description, canonicalPath } = {}) {
  useEffect(() => {
    const trimmedTitle = typeof title === "string" ? title.trim() : "";
    const resolvedTitle = !trimmedTitle
      ? DEFAULT_TITLE
      : trimmedTitle.toLowerCase().includes(SITE_NAME.toLowerCase())
        ? trimmedTitle
        : `${trimmedTitle} — ${SITE_NAME}`;

    const resolvedDescription =
      typeof description === "string" && description.trim()
        ? description.trim()
        : DEFAULT_DESCRIPTION;

    document.title = resolvedTitle;

    upsertMeta('meta[name="description"]', { name: "description" }, resolvedDescription);
    upsertMeta('meta[property="og:title"]', { property: "og:title" }, resolvedTitle);
    upsertMeta(
      'meta[property="og:description"]',
      { property: "og:description" },
      resolvedDescription
    );

    if (typeof canonicalPath === "string" && canonicalPath.trim()) {
      const normalizedPath = canonicalPath.startsWith("/")
        ? canonicalPath
        : `/${canonicalPath}`;
      upsertCanonical(`${SITE_ORIGIN}${normalizedPath}`);
    }
  }, [title, description, canonicalPath]);
}