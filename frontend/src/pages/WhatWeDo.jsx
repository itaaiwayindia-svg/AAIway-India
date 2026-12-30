import { useState } from "react";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  WHAT_WE_DO_PROGRAMS,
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
import styles from "./WhatWeDo.module.css";

function firstImageOf(page) {
  if (!page) return "";
  if (page.featured_image) return page.featured_image;
  if (Array.isArray(page.images) && page.images.length > 0) {
    const first = page.images[0];
    return typeof first === "string" ? first : first?.src || "";
  }
  return "";
}

export function WhatWeDo() {
  const { loading, error, refetch, getPage } = useSiteData();
  const [lightboxItem, setLightboxItem] = useState(null);

  useDocumentMeta({
    title: "What We Do — Mentorship, Funding & Advisory",
    description:
      "Explore AAIWay India programs: Mentorship, Startup Advisory & Support, Startup Funding, Startup Marketing, Social Entrepreneurs, and Our Mentors.",
    canonicalPath: "/what-we-do",
  });

  const overviewPage = getPage("services-2");
  const overviewHtml = extractHtml(overviewPage);

  return (
    <PageTransition>
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">What We Do</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h1"
                immediate
                className="t-hero"
                lines={[
                  <>
                    From <em>early spark</em>
                  </>,
                  "to resilient venture.",
                ]}
              />
              <p className={`t-intro ${styles.lead}`}>
                Six core pillars supporting students, first-time founders, and
                social entrepreneurs with practical mentorship, advisory,
                marketing, and capital connections.
              </p>

              <nav className={styles.jumpBar} aria-label="Jump to program">
                {WHAT_WE_DO_PROGRAMS.map((prog) => (
                  <a
                    key={prog.slug}
                    href={`#${prog.slug}`}
                    className={styles.jumpPill}
                  >
                    <span className="t-label-sm">{prog.number}</span>
                    <span>{prog.title}</span>
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <StateNotice kind="loading" kicker="Loading programs" />
      ) : error ? (
        <StateNotice
          kind="error"
          title="Could not load program details"
          message={error}
          onRetry={refetch}
        />
      ) : (
        <>
          {overviewHtml && (
            <section className="section section-tight">
              <div className="container">
                <div className="grid-12">
                  <div className="col-3">
                    <span className="t-label">Overview</span>
                  </div>
                  <div className="col-9">
                    <SanitizedHtml
                      html={overviewHtml}
                      lang={detectLang(overviewPage)}
                      onImageClick={setLightboxItem}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}

          {WHAT_WE_DO_PROGRAMS.map((prog) => {
            const page = getPage(prog.slug);
            const html = extractHtml(page);
            const leadImage = firstImageOf(page);

            return (
              <section
                key={prog.slug}
                id={prog.slug}
                className={`section ${styles.programBlock}`}
              >
                <div className="container">
                  <div className="grid-12">
                    <div className="col-4">
                      <span className={`t-label ${styles.programKicker}`}>
                        {prog.number} / {prog.kicker}
                      </span>
                      <h2 className="t-feature">{page?.title || prog.title}</h2>
                      <p className={`t-body ${styles.programSummary}`}>
                        {prog.summary}
                      </p>
                      {leadImage && (
                        <div className={styles.programMedia}>
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxItem({
                                src: leadImage,
                                alt: page?.title || prog.title,
                                caption: page?.title || prog.title,
                              })
                            }
                            style={{ width: "100%" }}
                          >
                            <SmartImage
                              src={leadImage}
                              alt={page?.title || prog.title}
                              ratio="4 / 3"
                            />
                          </button>
                        </div>
                      )}
                      <div style={{ marginTop: "24px" }}>
                        <Button to="/contact" variant="secondary" compact>
                          Enquire about {prog.title}
                        </Button>
                      </div>
                    </div>

                    <div className="col-8">
                      {html ? (
                        <SanitizedHtml
                          html={html}
                          lang={detectLang(page)}
                          onImageClick={setLightboxItem}
                        />
                      ) : (
                        <p className="t-body" style={{ color: "var(--muted-foreground)" }}>
                          {prog.summary}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </>
      )}

      <Lightbox
        items={lightboxItem ? [lightboxItem] : []}
        activeIndex={lightboxItem ? 0 : -1}
        onClose={() => setLightboxItem(null)}
      />
    </PageTransition>
  );
}

export default WhatWeDo;