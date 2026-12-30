import { Link } from "react-router-dom";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { HAPPYTHON_EDITIONS, extractText } from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import SmartImage from "../components/ui/SmartImage";
import Button from "../components/ui/Button";
import styles from "./Events.module.css";

function firstImageOf(page) {
  if (!page) return "";
  if (page.featured_image) return page.featured_image;
  if (Array.isArray(page.images) && page.images.length > 0) {
    const first = page.images[0];
    return typeof first === "string" ? first : first?.src || "";
  }
  return "";
}

export function Events() {
  const { getEventPage, requiredGallery } = useSiteData();

  useDocumentMeta({
    title: "Happython Events Archive (2018–2027)",
    description:
      "Explore every annual edition of Happython by AAIWay India from 2018 through Happython 2027: Healthy Living.",
    canonicalPath: "/events",
  });

  const flagship = HAPPYTHON_EDITIONS[0];
  const flagshipPage = getEventPage(flagship.year);
  const archiveEditions = HAPPYTHON_EDITIONS.slice(1);
  const fallbackImg = Object.values(requiredGallery || {})[0] || "";

  return (
    <PageTransition>
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">Events &amp; Editions</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h1"
                immediate
                className="t-hero"
                lines={[
                  <>
                    <em>Happython</em>
                  </>,
                  "2018 — 2027.",
                ]}
              />
              <p className={`t-intro ${styles.lead}`}>
                Ten annual editions bringing students, families, senior
                citizens, mentors, and entrepreneurs together around a single
                civic theme each year.
              </p>
            </div>
          </div>

          {/* Flagship 2027 Card */}
          <div className={styles.flagship}>
            <div className="grid-12" style={{ alignItems: "center" }}>
              <div className="col-6">
                <span className={`t-label ${styles.flagshipBadge}`}>
                  {flagship.status} &middot; {flagship.year}
                </span>
                <h2 className="t-feature">
                  {flagshipPage?.title || `Happython ${flagship.year}: ${flagship.theme}`}
                </h2>
                <p className={`t-body ${styles.flagshipCopy}`}>
                  {extractText(flagshipPage).slice(0, 240) || flagship.summary}
                </p>
                <div style={{ marginTop: "28px" }}>
                  <Button to={`/events/${flagship.year}`}>
                    Open Happython {flagship.year}
                  </Button>
                </div>
              </div>

              <div className="col-6">
                <SmartImage
                  src={firstImageOf(flagshipPage)}
                  fallbackSrc={fallbackImg}
                  alt={`Happython ${flagship.year}`}
                  label={`Happython ${flagship.year}: ${flagship.theme}`}
                  ratio="16 / 10"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 2026 -> 2018 Archive */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">Past Editions</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h2"
                className="t-feature"
                lines={["Every chapter in the archive"]}
              />
            </div>
          </div>

          <div className="row-list">
            {archiveEditions.map((edition) => {
              const page = getEventPage(edition.year);
              const thumb = firstImageOf(page);
              const snippet = extractText(page);

              return (
                <Link
                  key={edition.year}
                  to={`/events/${edition.year}`}
                  className={`row-interactive has-arrow ${styles.editionRow}`}
                >
                  <div className={`row-item row-interactive-inner ${styles.editionInner}`}>
                    <span className={`col-2 t-timeline ${styles.editionYear}`}>
                      {edition.year}
                    </span>

                    <div className="col-2">
                      <SmartImage
                        src={thumb}
                        alt={`Happython ${edition.year}`}
                        label={`${edition.year}`}
                        tag="Archive"
                        ratio="4 / 3"
                      />
                    </div>

                    <div className="col-6">
                      <span className={`t-list-title ${styles.editionTheme}`}>
                        {page?.title || edition.theme}
                      </span>
                      <p className={styles.editionSummary}>
                        {snippet
                          ? `${snippet.slice(0, 165)}${snippet.length > 165 ? "..." : ""}`
                          : edition.summary}
                      </p>
                    </div>

                    <span className={`col-2 ${styles.editionCta}`}>
                      <span>View edition</span>
                      <span className="arrow-shift" aria-hidden="true">
                        &rarr;
                      </span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default Events;