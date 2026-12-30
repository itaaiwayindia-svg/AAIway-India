import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  detectLang,
  estimateReadingTime,
  extractHtml,
  extractText,
  formatDate,
} from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import SanitizedHtml from "../components/ui/SanitizedHtml";
import SmartImage from "../components/ui/SmartImage";
import StateNotice from "../components/ui/StateNotice";
import Lightbox from "../components/ui/Lightbox";
import styles from "./BlogPost.module.css";

export function BlogPost() {
  const { slug } = useParams();
  const { posts, loading, error, refetch, getPost } = useSiteData();
  const [lightboxItem, setLightboxItem] = useState(null);

  const post = getPost(slug);
  const lang = detectLang(post);
  const html = extractHtml(post);

  useDocumentMeta({
    title: post?.title || "Article",
    description: extractText(post).slice(0, 155),
    canonicalPath: `/blog/${slug}`,
  });

  const currentIdx = posts.findIndex((p) => p.slug === slug);
  const prevPost = currentIdx > 0 ? posts[currentIdx - 1] : null;
  const nextPost =
    currentIdx >= 0 && currentIdx < posts.length - 1
      ? posts[currentIdx + 1]
      : null;

  if (loading) {
    return (
      <PageTransition>
        <StateNotice kind="loading" kicker="Loading article" />
      </PageTransition>
    );
  }

  if (error) {
    return (
      <PageTransition>
        <StateNotice
          kind="error"
          title="Could not load article"
          message={error}
          onRetry={refetch}
        />
      </PageTransition>
    );
  }

  if (!post) {
    return (
      <PageTransition>
        <StateNotice
          kind="empty"
          kicker="Article Not Found"
          title="This story could not be found."
          message="It may have been moved or renamed. Browse all published AAIWay India stories below."
          actionTo="/blog"
          actionLabel="Back to Blog"
        />
      </PageTransition>
    );
  }

  return (
    <PageTransition lang={lang}>
      <article>
        <header className={`section section-first ${styles.hero}`}>
          <div className="container">
            <div className={styles.heroInner}>
              <Link to="/blog" className={`link-sweep ${styles.backLink}`}>
                <span aria-hidden="true">&larr;</span>
                <span>All Stories</span>
              </Link>

              <RevealHeading
                as="h1"
                immediate
                lang={lang}
                className="t-feature-wide"
                lines={[post.title]}
              />

              <div className={styles.metaBar}>
                {post.date && (
                  <span className="t-label">{formatDate(post.date)}</span>
                )}
                <span className="t-label">{estimateReadingTime(post)}</span>
                {lang === "hi" && (
                  <span
                    className="t-label"
                    style={{ color: "var(--primary-text)" }}
                  >
                    Hindi
                  </span>
                )}
              </div>

              {post.featured_image && (
                <div className={styles.featuredVisual}>
                  <button
                    type="button"
                    style={{ width: "100%" }}
                    onClick={() =>
                      setLightboxItem({
                        src: post.featured_image,
                        alt: post.title,
                        caption: post.title,
                      })
                    }
                  >
                    <SmartImage
                      src={post.featured_image}
                      alt={post.title}
                      ratio="16 / 10"
                      fit="contain"
                      priority
                    />
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section className="section">
          <div className="container">
            <div className={styles.articleBody}>
              <SanitizedHtml
                html={html}
                lang={lang}
                wide
                onImageClick={setLightboxItem}
              />
            </div>
          </div>
        </section>

        {(prevPost || nextPost) && (
          <section className="section section-tight">
            <div className="container">
              <nav className={styles.pager} aria-label="Adjacent articles">
                <div className={styles.pagerCol}>
                  {prevPost && (
                    <Link
                      to={`/blog/${prevPost.slug}`}
                      className={`link-sweep ${styles.pagerLink}`}
                    >
                      <span className="t-label-sm">&larr; Newer Story</span>
                      <span
                        lang={detectLang(prevPost)}
                        className="t-list-title"
                      >
                        {prevPost.title}
                      </span>
                    </Link>
                  )}
                </div>

                <div className={styles.pagerCol} style={{ textAlign: "right" }}>
                  {nextPost && (
                    <Link
                      to={`/blog/${nextPost.slug}`}
                      className={`link-sweep ${styles.pagerLink}`}
                    >
                      <span className="t-label-sm">Older Story &rarr;</span>
                      <span
                        lang={detectLang(nextPost)}
                        className="t-list-title"
                      >
                        {nextPost.title}
                      </span>
                    </Link>
                  )}
                </div>
              </nav>
            </div>
          </section>
        )}
      </article>

      <Lightbox
        items={lightboxItem ? [lightboxItem] : []}
        activeIndex={lightboxItem ? 0 : -1}
        onClose={() => setLightboxItem(null)}
      />
    </PageTransition>
  );
}

export default BlogPost;