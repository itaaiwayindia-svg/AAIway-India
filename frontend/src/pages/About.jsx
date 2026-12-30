import { useState } from "react";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  AYEG_BENEFITS,
  ORGANIZATION,
  detectLang,
  extractHtml,
} from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import SanitizedHtml from "../components/ui/SanitizedHtml";
import SmartImage from "../components/ui/SmartImage";
import StateNotice from "../components/ui/StateNotice";
import Lightbox from "../components/ui/Lightbox";
import Button from "../components/ui/Button";
import styles from "./About.module.css";

function normalizePageImages(page) {
  if (!page || !Array.isArray(page.images)) return [];
  return page.images
    .map((img, i) =>
      typeof img === "string"
        ? { src: img, alt: `${page.title || "AAIWay India"} photo ${i + 1}` }
        : {
            src: img?.src || img?.url || "",
            alt: img?.alt || `${page.title || "AAIWay India"} photo ${i + 1}`,
          }
    )
    .filter((item) => item.src);
}

export function About() {
  const { loading, error, refetch, getPage } = useSiteData();
  const [lightboxItems, setLightboxItems] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  useDocumentMeta({
    title: "About AAIWay India & AYEG",
    description:
      "Learn about AAIWay India, AAIWay Young Entrepreneurs Group (AYEG), our mentors, and our community mission in Indore.",
    canonicalPath: "/about",
  });

  const aboutPage = getPage("about-2");
  const mentorsPage = getPage("mentors");
  const aboutHtml = extractHtml(aboutPage);
  const mentorsHtml = extractHtml(mentorsPage);
  const aboutImages = normalizePageImages(aboutPage);

  const openSingleImage = (img) => {
    setLightboxItems([img]);
    setLightboxIndex(0);
  };

  return (
    <PageTransition>
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">About Us</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h1"
                immediate
                className="t-hero"
                lines={[
                  <>
                    Community-first <em>innovation</em>,
                  </>,
                  "rooted in Indore.",
                ]}
              />
              <p className={`t-intro ${styles.lead}`}>
                {ORGANIZATION.name} and {ORGANIZATION.youthWing} unite students,
                entrepreneurs, clinicians, and civic mentors to turn social and
                wellness challenges into lasting local impact.
              </p>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <StateNotice kind="loading" kicker="Loading organization profile" />
      ) : error ? (
        <StateNotice
          kind="error"
          title="Could not load About content"
          message={error}
          onRetry={refetch}
        />
      ) : (
        <>
          {/* Migrated About Content */}
          <section className="section">
            <div className="container">
              <div className="grid-12">
                <aside className={`col-4 ${styles.sideMeta}`}>
                  <div className={styles.metaCard}>
                    <span className="t-label-sm">Organization</span>
                    <span className="t-list-title">{ORGANIZATION.name}</span>
                    <span className="t-body-list" style={{ color: "var(--muted-foreground)" }}>
                      {ORGANIZATION.city}
                    </span>
                  </div>
                  <div className={styles.metaCard}>
                    <span className="t-label-sm">Youth Wing</span>
                    <span className="t-list-title">AYEG</span>
                    <span className="t-body-list" style={{ color: "var(--muted-foreground)" }}>
                      Mentorship, campus entrepreneurship, and annual Happython
                      cohorts.
                    </span>
                  </div>
                  <Button to="/what-we-do" variant="secondary">
                    Explore Our Programs
                  </Button>
                </aside>

                <div className="col-8">
                  {aboutHtml ? (
                    <SanitizedHtml
                      html={aboutHtml}
                      lang={detectLang(aboutPage)}
                      onImageClick={openSingleImage}
                    />
                  ) : (
                    <p className="t-body">
                      AAIWay India works across mentorship, youth
                      entrepreneurship, health awareness, and inclusive social
                      ventures in Indore and beyond.
                    </p>
                  )}

                  {aboutImages.length > 0 && (
                    <div className={styles.galleryGrid}>
                      {aboutImages.slice(0, 6).map((img, idx) => (
                        <button
                          key={img.src}
                          type="button"
                          onClick={() => {
                            setLightboxItems(aboutImages);
                            setLightboxIndex(idx);
                          }}
                          aria-label={`View image: ${img.alt}`}
                        >
                          <SmartImage
                            src={img.src}
                            alt={img.alt}
                            ratio="4 / 3"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* AYEG Pillars */}
          <section className="section">
            <div className="container">
              <div className="section-head">
                <div className="section-head-meta">
                  <span className="t-label">AYEG Membership</span>
                </div>
                <div className="section-head-main">
                  <RevealHeading
                    as="h2"
                    className="t-feature"
                    lines={["How young founders grow with us"]}
                  />
                </div>
              </div>

              <div className="grid-2-compact row-list">
                {AYEG_BENEFITS.map((item) => (
                  <div key={item.number} className={styles.benefitCell}>
                    <span className="t-label-sm">{item.number}</span>
                    <h3
                      className="t-list-title"
                      style={{ marginTop: "8px", marginBottom: "8px" }}
                    >
                      {item.title}
                    </h3>
                    <p className="t-body-list" style={{ color: "var(--muted-foreground)" }}>
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Mentors Section (migrated `mentors` page) */}
          {mentorsHtml && (
            <section className="section" id="mentors">
              <div className="container">
                <div className="section-head">
                  <div className="section-head-meta">
                    <span className="t-label">Advisory Circle</span>
                  </div>
                  <div className="section-head-main">
                    <RevealHeading
                      as="h2"
                      className="t-section"
                      lines={[
                        <>
                          Our <em>Mentors</em>.
                        </>,
                      ]}
                    />
                  </div>
                </div>

                <div className="grid-12">
                  <div className="col-8 start-4">
                    <SanitizedHtml
                      html={mentorsHtml}
                      lang={detectLang(mentorsPage)}
                      onImageClick={openSingleImage}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <Lightbox
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(-1)}
        onNavigate={setLightboxIndex}
      />
    </PageTransition>
  );
}

export default About;