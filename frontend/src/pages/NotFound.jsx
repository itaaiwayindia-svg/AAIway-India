import { useDocumentMeta } from "../hooks/useDocumentMeta";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import Button from "../components/ui/Button";

export function NotFound() {
  useDocumentMeta({
    title: "Page Not Found",
    description: "The requested page could not be found on AAIWay India.",
  });

  return (
    <PageTransition>
      <section className="section section-first">
        <div className="container">
          <div className="grid-12">
            <div className="col-3">
              <span className="t-label" style={{ color: "var(--primary-text)" }}>
                Error 404
              </span>
            </div>
            <div className="col-9">
              <RevealHeading
                as="h1"
                immediate
                className="t-section"
                lines={[
                  <>
                    This page does <em>not exist</em>.
                  </>,
                ]}
              />
              <p
                className="t-intro"
                style={{
                  marginTop: "24px",
                  maxWidth: "48ch",
                  color: "var(--muted-foreground)",
                }}
              >
                The link may be outdated or mistyped. Explore Happython 2027 or
                return to the AAIWay India home page.
              </p>
              <div
                style={{
                  marginTop: "32px",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "16px",
                }}
              >
                <Button to="/">Return Home</Button>
                <Button to="/events" variant="secondary">
                  Browse Happython Archive
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default NotFound;