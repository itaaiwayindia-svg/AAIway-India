import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  detectLang,
  estimateReadingTime,
  extractText,
  formatDate,
} from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import SmartImage from "../components/ui/SmartImage";
import StateNotice from "../components/ui/StateNotice";
import styles from "./Blog.module.css";

function firstImageOf(post) {
  if (!post) return "";
  if (post.featured_image) return post.featured_image;
  if (Array.isArray(post.images) && post.images.length > 0) {
    const first = post.images[0];
    return typeof first === "string" ? first : first?.src || "";
  }
  return "";
}

export function Blog() {
  const { posts, loading, error, refetch } = useSiteData();
  const [langFilter, setLangFilter] = useState("all");
  const [query, setQuery] = useState("");

  useDocumentMeta({
    title: "Stories & Blog",
    description:
      "Articles, event reports, women's leadership spotlights, and preventive health notes from AAIWay India.",
    canonicalPath: "/blog",
  });

  const enrichedPosts = useMemo(
    () =>
      posts.map((post) => ({
        ...post,
        resolvedLang: detectLang(post),
        plainExcerpt: extractText(post),
      })),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedPosts.filter((post) => {
      if (langFilter !== "all" && post.resolvedLang !== langFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (post.title || "").toLowerCase().includes(q) ||
        post.plainExcerpt.toLowerCase().includes(q)
      );
    });
  }, [enrichedPosts, langFilter, query]);

  const counts = useMemo(() => {
    let hi = 0;
    let en = 0;
    for (const p of enrichedPosts) {
      if (p.resolvedLang === "hi") hi += 1;
      else en += 1;
    }
    return { all: enrichedPosts.length, en, hi };
  }, [enrichedPosts]);

  return (
    <PageTransition>
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">Journal &amp; Notes</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h1"
                immediate
                className="t-hero"
                lines={[
                  <>
                    Stories &amp; <em>reflections</em>.
                  </>,
                ]}
              />
              <p className={`t-intro ${styles.lead}`}>
                Field notes on entrepreneurship, women changemakers, senior
                wellness, and preventive health across English and Hindi.
              </p>

              <div className={styles.controls}>
                <div className={styles.tabs} role="tablist" aria-label="Filter by language">
                  {[
                    { id: "all", label: `All (${counts.all})` },
                    { id: "en", label: `English (${counts.en})` },
                    ...(counts.hi > 0
                      ? [{ id: "hi", label: `Hindi (${counts.hi})` }]
                      : []),
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={langFilter === tab.id}
                      className={[
                        styles.tab,
                        langFilter === tab.id ? styles.tabActive : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => setLangFilter(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className={styles.searchWrap}>
                  <label htmlFor="blog-search" className="sr-only">
                    Search articles
                  </label>
                  <input
                    id="blog-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search stories..."
                    className={styles.searchInput}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <StateNotice kind="loading" kicker="Loading articles" />
      ) : error ? (
        <StateNotice
          kind="error"
          title="Could not load blog posts"
          message={error}
          onRetry={refetch}
        />
      ) : filteredPosts.length === 0 ? (
        <StateNotice
          kind="empty"
          kicker="No matching stories"
          title="Nothing matched your search."
          message="Try clearing the search query or switching back to All languages."
        />
      ) : (
        <section className="section">
          <div className="container">
            <div className={styles.postGrid}>
              {filteredPosts.map((post) => (
                <article key={post.slug}>
                  <Link
                    to={`/blog/${post.slug}`}
                    className={`has-arrow ${styles.card}`}
                  >
                    <SmartImage
                      src={firstImageOf(post)}
                      alt={post.title}
                      label={post.title}
                      ratio="4 / 3"
                    />
                    <div className={styles.cardMeta}>
                      <span className="t-label-sm">
                        {formatDate(post.date) || "AAIWay Journal"}
                      </span>
                      <span className="t-label-sm">
                        {post.resolvedLang === "hi"
                          ? "Hindi"
                          : estimateReadingTime(post)}
                      </span>
                    </div>
                    <h2
                      lang={post.resolvedLang}
                      className={`t-list-title ${styles.cardTitle}`}
                    >
                      {post.title}
                    </h2>
                    <p
                      lang={post.resolvedLang}
                      className={styles.cardExcerpt}
                    >
                      {post.plainExcerpt.slice(0, 155)}
                      {post.plainExcerpt.length > 155 ? "..." : ""}
                    </p>
                    <span className={styles.readMore}>
                      <span>Read article</span>
                      <span className="arrow-shift" aria-hidden="true">
                        &rarr;
                      </span>
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  );
}

export default Blog;