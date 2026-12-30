import { useMemo, useState } from "react";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  KNOWN_PARTNER_NAMES,
  prettifyFilename,
} from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import SmartImage from "../components/ui/SmartImage";
import StateNotice from "../components/ui/StateNotice";
import Lightbox from "../components/ui/Lightbox";
import Button from "../components/ui/Button";
import styles from "./Gallery.module.css";

const PAGE_SIZE = 24;

function resolveLabel(filename) {
  if (!filename) return "AAIWay India Archive";
  const stripped = filename.replace(/^[a-f0-9]{6,12}-/i, "");
  if (KNOWN_PARTNER_NAMES[filename]) return KNOWN_PARTNER_NAMES[filename];
  if (KNOWN_PARTNER_NAMES[stripped]) return KNOWN_PARTNER_NAMES[stripped];
  return prettifyFilename(filename);
}

export function Gallery() {
  const { gallery, requiredGallery, loading, error, refetch } = useSiteData();
  const [filter, setFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  useDocumentMeta({
    title: "Media Gallery",
    description:
      "Photography and event moments from AAIWay India, AYEG workshops, partners, and Happython editions (2018–2027).",
    canonicalPath: "/gallery",
  });

  const { featuredItems, archiveItems } = useMemo(() => {
    const featuredSrcs = new Set();
    const featured = Object.entries(requiredGallery || {}).map(([key, src]) => {
      featuredSrcs.add(src);
      return {
        id: `featured-${key}`,
        src,
        alt: resolveLabel(key),
        caption: resolveLabel(key),
        category: "Featured",
      };
    });

    const archive = (gallery || [])
      .filter(
        (item) =>
          item &&
          item.src &&
          !item.is_theme_junk &&
          !item.is_thumbnail &&
          !featuredSrcs.has(item.src)
      )
      .map((item, idx) => {
        const fname = item.filename || item.src.split("/").pop() || "";
        const label = resolveLabel(fname);
        return {
          id: `${idx}-${fname}`,
          src: item.src,
          alt: label,
          caption: label,
          category: "Archive",
        };
      });

    return { featuredItems: featured, archiveItems: archive };
  }, [gallery, requiredGallery]);

  const activeItems = useMemo(() => {
    if (filter === "featured") return featuredItems;
    if (filter === "archive") return archiveItems;
    return [...featuredItems, ...archiveItems];
  }, [filter, featuredItems, archiveItems]);

  const displayedItems = activeItems.slice(0, visibleCount);
  const hasMore = visibleCount < activeItems.length;

  const handleFilterChange = (next) => {
    setFilter(next);
    setVisibleCount(PAGE_SIZE);
    setLightboxIndex(-1);
  };

  return (
    <PageTransition>
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">Media Archive</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h1"
                immediate
                className="t-hero"
                lines={[
                  <>
                    Community in <em>frames</em>.
                  </>,
                ]}
              />
              <p className={`t-intro ${styles.lead}`}>
                Snapshots from Happython stages, mentorship circles, partner
                collaborations, and grassroots initiatives across Indore.
              </p>

              <div className={styles.tabs} role="tablist" aria-label="Filter gallery">
                {[
                  {
                    id: "all",
                    label: `All (${featuredItems.length + archiveItems.length})`,
                  },
                  { id: "featured", label: `Featured (${featuredItems.length})` },
                  { id: "archive", label: `Archive (${archiveItems.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === tab.id}
                    className={[
                      styles.tab,
                      filter === tab.id ? styles.tabActive : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => handleFilterChange(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <StateNotice kind="loading" kicker="Loading gallery" />
      ) : error ? (
        <StateNotice
          kind="error"
          title="Could not load media gallery"
          message={error}
          onRetry={refetch}
        />
      ) : displayedItems.length === 0 ? (
        <StateNotice
          kind="empty"
          title="No images in this view"
          message="Switch to All to browse the full AAIWay India photo archive."
        />
      ) : (
        <section className="section">
          <div className="container">
            <div className={styles.grid}>
              {displayedItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles.tile}
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open image: ${item.caption}`}
                >
                  <SmartImage
                    src={item.src}
                    alt={item.alt}
                    label={item.caption}
                    ratio="4 / 3"
                  />
                  <span className={styles.tileCaption}>{item.caption}</span>
                </button>
              ))}
            </div>

            {hasMore && (
              <div className={styles.loadMoreWrap}>
                <Button
                  type="button"
                  variant="secondary"
                  arrow="down"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  Load more photos ({activeItems.length - visibleCount} remaining)
                </Button>
              </div>
            )}
          </div>
        </section>
      )}

      <Lightbox
        items={activeItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onNavigate={setLightboxIndex}
      />
    </PageTransition>
  );
}

export default Gallery;