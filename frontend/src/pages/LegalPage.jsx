import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { detectLang, extractHtml } from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import SanitizedHtml from "../components/ui/SanitizedHtml";
import StateNotice from "../components/ui/StateNotice";

export function LegalPage({ slug, fallbackTitle, canonicalPath }) {
  const { loading, error, refetch, getPage } = useSiteData();
  const page = getPage(slug);
  const title = page?.title || fallbackTitle;
  const html = extractHtml(page);

  useDocumentMeta({
    title,
    description: `${title} for AAIWay India (aaiwayindia.in).`,
    canonicalPath,
  });

  return (
    <PageTransition>
      <section
        className="section section-first"
        style={{ paddingBottom: "clamp(36px, 5vw, 60px)" }}
      >
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">Legal &amp; Policy</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h1"
                immediate
                className="t-section"
                lines={[title]}
              />
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <StateNotice kind="loading" kicker="Loading policy document" />
      ) : error ? (
        <StateNotice
          kind="error"
          title={`Could not load ${title}`}
          message={error}
          onRetry={refetch}
        />
      ) : (
        <section className="section">
          <div className="container">
            <div className="grid-12">
              <div className="col-8 start-4">
                {html ? (
                  <SanitizedHtml html={html} lang={detectLang(page)} />
                ) : (
                  <p className="t-body" style={{ color: "var(--muted-foreground)" }}>
                    Policy details are currently being updated. Please contact
                    AAIWay India for any immediate clarifications.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  );
}

export default LegalPage;