import { useCallback, useEffect, useMemo, useState } from "react";

export const EVENT_YEAR_SLUGS = {
  2018: "happython-2018",
  2019: "happython-2019",
  2020: "our-work",
  2021: "happython-2021",
  2022: "happython-2022",
  2023: "happython-2023",
  2024: "happython-2024",
  2025: "happython-2025",
  2026: "happython-2026-empowering-youth-to-build-nutrition-led-startups-for-a-healthier-society",
  2027: "happython-2027",
};

let cachedData = null;
let inflightPromise = null;

function buildIndexedPayload(raw) {
  const pages = Array.isArray(raw?.pages) ? raw.pages : [];
  const posts = Array.isArray(raw?.posts) ? raw.posts : [];
  const gallery = Array.isArray(raw?.gallery) ? raw.gallery : [];
  const requiredGallery =
    raw?.required_gallery && typeof raw.required_gallery === "object"
      ? raw.required_gallery
      : {};

  const pagesBySlug = new Map();
  const pagesByPath = new Map();
  for (const page of pages) {
    if (page?.slug) {
      pagesBySlug.set(page.slug, page);
    }
    if (page?.path) {
      pagesByPath.set(page.path, page);
    }
  }

  // Keep posts newest-first by parsing the migrated date string when available.
  const sortedPosts = [...posts].sort((a, b) => {
    const timeA = Date.parse(a?.date || a?.date_iso || "") || 0;
    const timeB = Date.parse(b?.date || b?.date_iso || "") || 0;
    return timeB - timeA;
  });

  const postsBySlug = new Map();
  for (const post of sortedPosts) {
    if (post?.slug) {
      postsBySlug.set(post.slug, post);
    }
  }

  return {
    meta: raw?.meta || {},
    pages,
    posts: sortedPosts,
    gallery,
    requiredGallery,
    allowedExternalLinks: Array.isArray(raw?.allowed_external_links)
      ? raw.allowed_external_links
      : [],
    pagesBySlug,
    pagesByPath,
    postsBySlug,
  };
}

async function fetchSiteContent({ force = false } = {}) {
  if (!force && cachedData) {
    return cachedData;
  }
  if (!force && inflightPromise) {
    return inflightPromise;
  }

  const request = fetch("/api/content", {
    headers: { Accept: "application/json" },
  })
    .then(async (response) => {
      if (!response.ok) {
        let detail = `Failed to load site content (HTTP ${response.status}).`;
        try {
          const body = await response.json();
          if (body?.detail) {
            detail = String(body.detail);
          }
        } catch {
          // Non-JSON error body
        }
        throw new Error(detail);
      }
      const json = await response.json();
      const indexed = buildIndexedPayload(json);
      cachedData = indexed;
      return indexed;
    })
    .finally(() => {
      if (inflightPromise === request) {
        inflightPromise = null;
      }
    });

  inflightPromise = request;
  return request;
}

export function useSiteData() {
  const [data, setData] = useState(() => cachedData);
  const [loading, setLoading] = useState(() => cachedData === null);
  const [error, setError] = useState(null);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchSiteContent({ force });
      setData(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load site content.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (cachedData) {
      setData(cachedData);
      setLoading(false);
      return undefined;
    }

    let active = true;
    fetchSiteContent()
      .then((result) => {
        if (active) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load site content.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const getPage = useCallback(
    (slug) => {
      if (!data || !slug) {
        return null;
      }
      return data.pagesBySlug.get(slug) || null;
    },
    [data]
  );

  const getEventPage = useCallback(
    (year) => {
      const slug = EVENT_YEAR_SLUGS[Number(year)];
      if (!data || !slug) {
        return null;
      }
      return data.pagesBySlug.get(slug) || null;
    },
    [data]
  );

  const getPost = useCallback(
    (slug) => {
      if (!data || !slug) {
        return null;
      }
      return data.postsBySlug.get(slug) || null;
    },
    [data]
  );

  const refetch = useCallback(() => load(true), [load]);

  return useMemo(
    () => ({
      data,
      pages: data?.pages || [],
      posts: data?.posts || [],
      gallery: data?.gallery || [],
      requiredGallery: data?.requiredGallery || {},
      loading,
      error,
      refetch,
      getPage,
      getEventPage,
      getPost,
    }),
    [data, loading, error, refetch, getPage, getEventPage, getPost]
  );
}