import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  HAPPYTHON_EDITIONS,
  detectLang,
  extractHtml,
  extractText,
} from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import SanitizedHtml from "../components/ui/SanitizedHtml";
import SmartImage from "../components/ui/SmartImage";
import StateNotice from "../components/ui/StateNotice";
import Lightbox from "../components/ui/Lightbox";
import Button from "../components/ui/Button";
import styles from "./EventDetail.module.css";

function collectImages(page) {
  if (!page) return [];
  const seen = new Set();
  const out = [];
  const add = (src, alt) => {
    if (!src || seen.has(src)) return;
    seen.add(src);
    out.push({ src, alt: alt || page.title || "Happython Archive" });
  };
  if (page.featured_image) {
    add(page.featured_image, page.title);
  }
  if (Array.isArray(page.images)) {
    page.images.forEach((img, idx) => {
      if (typeof img === "string") {
        add(img, `${page.title || "Happython"} photo ${idx + 1}`);
      } else if (img?.src) {
        add(img.src, img.alt || `${page.title || "Happython"} photo ${idx + 1}`);
      }
    });
  }
  return out;
}

export function EventDetail() {
  const { year } = useParams();
  const numericYear = Number(year);
  const { loading, error, refetch, getEventPage } = useSiteData();
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const editionIndex = HAPPYTHON_EDITIONS.findIndex(
    (e) => e.year === numericYear
  );
  const editionMeta =
    editionIndex >= 0 ? HAPPYTHON_EDITIONS[editionIndex] : null;
  const page = getEventPage(numericYear);

  const pageTitle =
    page?.title ||
    (editionMeta
      ? `Happython ${editionMeta.year}: ${editionMeta.theme}`
      : `Happython ${year}`);

  useDocumentMeta({
    title: pageTitle,
    description:
      extractText(page).slice(0, 155) ||
      editionMeta?.summary ||
      "Happython edition archive from AAIWay India.",
    canonicalPath: `/events/${year}`,
  });

  const images = useMemo(() => collectImages(page), [page]);
  const html = extractHtml(page);
  const lang = detectLang(page);

  const newerEdition =
    editionIndex > 0 ? HAPPYTHON_EDITIONS[editionIndex - 1] : null;
  const olderEdition =
    editionIndex >= 0 && editionIndex < HAPPYTHON_EDITIONS.length - 1
      ? HAPPYTHON_EDITIONS[editionIndex + 1]
      : null;

  if (!loading && !error && !editionMeta && !page) {
    return (
      <PageTransition>
        <StateNotice
          kind="empty"
          kicker="Edition Not Found"
          title={`We could not find Happython ${year}.`}
          message="Browse our complete 2018–2027 Happython archive to explore every edition."
          actionTo="/events"
          actionLabel="View All Editions"
        />
      </PageTransition>
    );
  }

  return (
    <PageTransition lang={lang}>
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <Link to="/events" className={`link-sweep ${styles.backLink}`}>
            <span aria-hidden="true">&larr;</span>
            <span>All Happython Editions</span>
          </Link>

          <RevealHeading
            as="h1"
            immediate
            lang={lang}
            className="t-feature-wide"
            lines={[pageTitle]}
          />

          <div className={styles.metaBar}>
            <span className="t-label" style={{ color: "var(--primary-text)" }}>
              {editionMeta?.status || `Edition ${year}`}
            </span>
            {editionMeta?.theme && (
              <span className="t-label">Theme: {editionMeta.theme}</span>
            )}
            <span className="t-label">AAIWay India &middot; Indore</span>
          </div>

          {images[0] && (
            <div className={styles.featuredVisual}>
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                style={{ width: "100%" }}
                aria-label={`Open ${pageTitle} image in full screen`}
              >
                <SmartImage
                  src={images[0].src}
                  alt={images[0].alt}
                  ratio="16 / 9"
                  priority
                />
              </button>
            </div>
          )}
        </div>
      </section>

      {loading ? (
        <StateNotice kind="loading" kicker={`Loading Happython ${year}`} />
      ) : error ? (
        <StateNotice
          kind="error"
          title={`Could not load Happython ${year}`}
          message={error}
          onRetry={refetch}
        />
      ) : (
        <>
          <section className="section">
            <div className="container">
              <div className="grid-12">
                <aside className="col-3">
                  <span className="t-label">Edition Details</span>
                  <p
                    className="t-body-list"
                    style={{
                      marginTop: "12px",
                      color: "var(--muted-foreground)",
                    }}
                  >
                    {editionMeta?.summary}
                  </p>
                  {numericYear === 2027 && (
                    <div style={{ marginTop: "24px" }}>
                      <Button to="/contact" compact>
                        Join / Partner 2027
                      </Button>
                    </div>
                  )}
                </aside>

                <div className="col-9">
                  {html ? (
                    <SanitizedHtml
                      html={html}
                      lang={lang}
                      onImageClick={(clicked) => {
                        const idx = images.findIndex(
                          (item) => item.src === clicked.src
                        );
                        setLightboxIndex(idx >= 0 ? idx : 0);
                      }}
                    />
                  ) : (
                    <p className="t-body">{editionMeta?.summary}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {images.length > 1 && (
            <section className="section section-tight">
              <div className="container">
                <div className="section-head">
                  <div className="section-head-meta">
                    <span className="t-label">Edition Photos</span>
                  </div>
                  <div className="section-head-main">
                    <h2 className="t-lead">
                      Captured moments from Happython {year}
                    </h2>
                  </div>
                </div>

                <div className={styles.galleryGrid}>
                  {images.map((img, idx) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`View photo ${idx + 1} from Happython ${year}`}
                    >
                      <SmartImage src={img.src} alt={img.alt} ratio="4 / 3" />
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Previous / Next Year Navigation */}
          <section className="section section-tight">
            <div className="container">
              <nav className={styles.pager} aria-label="Adjacent editions">
                <div>
                  {newerEdition && (
                    <Link
                      to={`/events/${newerEdition.year}`}
                      className={`link-sweep ${styles.pagerLink}`}
                    >
                      <span className="t-label-sm">&larr; Newer Edition</span>
                      <span className="t-list-title">
                        Happython {newerEdition.year}: {newerEdition.theme}
                      </span>
                    </Link>
                  )}
                </div>

                <div style={{ textAlign: "right" }}>
                  {olderEdition && (
                    <Link
                      to={`/events/${olderEdition.year}`}
                      className={`link-sweep ${styles.pagerLink}`}
                    >
                      <span className="t-label-sm">Earlier Edition &rarr;</span>
                      <span className="t-list-title">
                        Happython {olderEdition.year}: {olderEdition.theme}
                      </span>
                    </Link>
                  )}
                </div>
              </nav>
            </div>
          </section>
        </>
      )}

      <Lightbox
        items={images}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onNavigate={setLightboxIndex}
      />
    </PageTransition>
  );
}

export default EventDetail;