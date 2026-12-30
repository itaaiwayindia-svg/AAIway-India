import { Link } from "react-router-dom";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  HAPPYTHON_EDITIONS,
  HOME_STATS,
  ORGANIZATION,
  WHAT_WE_DO_PROGRAMS,
  detectLang,
  extractText,
  formatDate,
  prettifyFilename,
} from "../data/siteContent";
import PageTransition from "../components/ui/PageTransition";
import RevealHeading from "../components/ui/RevealHeading";
import Button from "../components/ui/Button";
import SmartImage from "../components/ui/SmartImage";
import AyegShowcase from "../components/sections/AyegShowcase";
import styles from "./Home.module.css";

function firstImageOf(record) {
  if (!record) return "";
  if (record.featured_image) return record.featured_image;
  if (Array.isArray(record.images) && record.images.length > 0) {
    const first = record.images[0];
    return typeof first === "string" ? first : first?.src || "";
  }
  return "";
}

export function Home() {
  const { posts, requiredGallery, getPage, getEventPage } = useSiteData();

  useDocumentMeta({
    title: "AAIWay India — Happython 2027: Healthy Living",
    description:
      "AAIWay India and AAIWay Young Entrepreneurs Group (AYEG), Indore — empowering youth and communities through mentorship, social ventures, and Happython 2027: Healthy Living.",
    canonicalPath: "/",
  });

  const homePage = getPage("home");
  const flagshipPage = getEventPage(2027);
  const flagshipFallback = getEventPage(2026);

  const requiredEntries = Object.entries(requiredGallery || {}).slice(0, 6);
  const heroImage =
    firstImageOf(homePage) ||
    requiredEntries[0]?.[1] ||
    firstImageOf(flagshipPage) ||
    "";
  const rawFlagshipImage =
    firstImageOf(flagshipPage) ||
    firstImageOf(flagshipFallback) ||
    requiredEntries[1]?.[1] ||
    "";
  const flagshipImage =
    rawFlagshipImage && rawFlagshipImage !== heroImage
      ? rawFlagshipImage
      : requiredEntries.find(([, s]) => s !== heroImage)?.[1] ||
        rawFlagshipImage;

  const recentPosts = posts.slice(0, 3);
  const featuredEditions = HAPPYTHON_EDITIONS.slice(0, 5);

  return (
    <PageTransition>
      {/* 01 · Hero */}
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <div className={styles.heroMeta}>
            <span className={`t-label ${styles.heroKicker}`}>
              {ORGANIZATION.youthWing}
            </span>
            <span className="t-label">{ORGANIZATION.city}</span>
          </div>

          <RevealHeading
            as="h1"
            immediate
            className="t-hero"
            lines={[
              <>
                <span className="hero-em-light">Nourishing</span> ideas,
              </>,
              <>
                <span className="hero-em-dark">calming</span> communities.
              </>,
            ]}
          />

          <div className={`grid-12 ${styles.heroGrid}`}>
            <div className="col-7">
              <p className={`t-intro ${styles.heroCopy}`}>
                AAIWay India nurtures young entrepreneurs, grassroots mentors,
                and community-first wellness initiatives from Indore—leading
                into our flagship edition,{" "}
                <strong>Happython 2027: Healthy Living</strong>.
              </p>

              <div className={styles.heroActions}>
                <Button to="/events/2027">Explore Happython 2027</Button>
                <Button to="/what-we-do" variant="secondary">
                  What We Do
                </Button>
              </div>
            </div>

            <div className={`col-5 ${styles.scrollCue}`}>
              <span className="t-label">Scroll to explore</span>
              <span className="scroll-cue-track" aria-hidden="true">
                <span className="scroll-cue-bar" />
              </span>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <SmartImage
              src={heroImage}
              fallbackSrc={requiredEntries[0]?.[1]}
              alt="AAIWay India community and Happython showcase"
              label="Happython Community Showcase"
              ratio="16 / 9"
              priority
            />
            <div className={styles.captionRow}>
              <span className="t-label-sm">
                01 / AAIWay India &amp; AYEG Archive
              </span>
              <span className="t-label-sm">
                Annual Happython Cycles &middot; 2018&ndash;2027
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Flagship Spotlight: Happython 2027 */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">01 / Flagship 2027</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h2"
                className="t-section"
                lines={[
                  <>
                    Happython <em>2027</em>:
                  </>,
                  "Healthy Living.",
                ]}
              />
            </div>
          </div>

          <div className={styles.flagshipCard}>
            <div className="grid-12" style={{ alignItems: "center" }}>
              <div className="col-6">
                <span
                  className="t-label"
                  style={{ color: "var(--primary-text)" }}
                >
                  Upcoming Edition &middot; Indore
                </span>
                <p
                  className={`t-lead ${styles.flagshipCopy}`}
                  style={{ color: "var(--foreground)" }}
                >
                  Turning everyday health, preventive nutrition, and mindful
                  living into actionable youth-led ventures.
                </p>
                <p className={`t-body ${styles.flagshipCopy}`}>
                  {extractText(flagshipPage).slice(0, 260) ||
                    "Happython 2027 brings together students, founders, clinicians, and civic mentors to co-create practical solutions for healthier households and resilient local communities."}
                </p>
                <div className={styles.flagshipActions}>
                  <Button to="/events/2027">Read 2027 Program</Button>
                  <Link to="/contact" className="link-sweep t-button">
                    Register interest / partner
                  </Link>
                </div>
              </div>

              <div className="col-6">
                <SmartImage
                  src={flagshipImage}
                  alt="Happython 2027 Healthy Living"
                  label="Happython 2027: Healthy Living"
                  ratio="4 / 3"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 · AYEG Flagship Showcase */}
      <AyegShowcase />

      {/* 04 · Numbers / Impact */}
      <section className="section section-tight">
        <div className="container">
          <div className="grid-12">
            {HOME_STATS.map((stat) => (
              <div key={stat.label} className={`col-4 ${styles.statCard}`}>
                <div className={styles.statValue}>
                  {stat.value}
                  {stat.suffix && (
                    <span className={styles.statSuffix}>{stat.suffix}</span>
                  )}
                </div>
                <span className="t-list-title">{stat.label}</span>
                <p className={styles.statDetail}>{stat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · What We Do */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">02 / Capabilities</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h2"
                className="t-section"
                lines={[
                  <>
                    Built for <em>first-time</em>
                  </>,
                  "founders & changemakers.",
                ]}
              />
            </div>
          </div>

          <div className="row-list">
            {WHAT_WE_DO_PROGRAMS.map((item) => (
              <Link
                key={item.slug}
                to={`/what-we-do#${item.slug}`}
                className={`row-interactive has-arrow ${styles.rowLink}`}
              >
                <div className="row-item row-interactive-inner">
                  <span className="col-1 t-label">{item.number}</span>
                  <div className="col-4">
                    <span className="t-list-title">{item.title}</span>
                  </div>
                  <p className={`col-5 ${styles.rowSummary}`}>{item.summary}</p>
                  <span className={`col-2 ${styles.rowArrow}`}>
                    <span>Explore</span>
                    <span className="arrow-shift" aria-hidden="true">
                      &rarr;
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className={styles.sectionFooterAction}>
            <Button to="/what-we-do" variant="secondary">
              View All Programs
            </Button>
          </div>
        </div>
      </section>

      {/* 06 · Happython Timeline Preview */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">03 / Archive</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h2"
                className="t-section"
                lines={[
                  <>
                    A decade of <em>Happython</em>.
                  </>,
                ]}
              />
            </div>
          </div>

          <div className="row-list">
            {featuredEditions.map((edition) => (
              <Link
                key={edition.year}
                to={`/events/${edition.year}`}
                className={`row-interactive has-arrow ${styles.rowLink}`}
              >
                <div className="row-item row-interactive-inner">
                  <span className="col-2 t-timeline">{edition.year}</span>
                  <div className="col-4">
                    <span className="t-list-title">{edition.theme}</span>
                  </div>
                  <p className={`col-4 ${styles.rowSummary}`}>
                    {edition.summary}
                  </p>
                  <span className={`col-2 ${styles.rowArrow}`}>
                    <span>{edition.status}</span>
                    <span className="arrow-shift" aria-hidden="true">
                      &rarr;
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className={styles.sectionFooterAction}>
            <Button to="/events" variant="secondary">
              Browse All 10 Editions (2018&ndash;2027)
            </Button>
          </div>
        </div>
      </section>

      {/* 07 · Stories & Blog */}
      {recentPosts.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div className="section-head-meta">
                <span className="t-label">04 / Journal</span>
              </div>
              <div className="section-head-main">
                <RevealHeading
                  as="h2"
                  className="t-section"
                  lines={[
                    <>
                      Notes, awards &amp; <em>stories</em>.
                    </>,
                  ]}
                />
              </div>
            </div>

            <div className="grid-12">
              {recentPosts.map((post) => {
                const postLang = detectLang(post);
                return (
                  <article key={post.slug} className="col-4">
                    <Link to={`/blog/${post.slug}`} className={styles.storyCard}>
                      <SmartImage
                        src={firstImageOf(post)}
                        alt={post.title}
                        label={post.title}
                        ratio="4 / 3"
                      />
                      <div className={styles.storyMeta}>
                        <span className="t-label-sm">
                          {formatDate(post.date) || "AAIWay Journal"}
                        </span>
                        {postLang === "hi" && (
                          <span
                            className="t-label-sm"
                            style={{ color: "var(--primary-text)" }}
                          >
                            Hindi
                          </span>
                        )}
                      </div>
                      <h3
                        lang={postLang}
                        className={`t-list-title ${styles.storyTitle}`}
                      >
                        {post.title}
                      </h3>
                      <p lang={postLang} className={styles.storyExcerpt}>
                        {extractText(post).slice(0, 140)}
                        {extractText(post).length > 140 ? "..." : ""}
                      </p>
                    </Link>
                  </article>
                );
              })}
            </div>

            <div className={styles.sectionFooterAction}>
              <Button to="/blog" variant="secondary">
                Read All Stories
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* 08 · Community Gallery Preview */}
      {requiredEntries.length > 0 && (
        <section className="section section-tight">
          <div className="container">
            <div className="section-head">
              <div className="section-head-meta">
                <span className="t-label">05 / Moments</span>
              </div>
              <div className="section-head-main">
                <RevealHeading
                  as="h2"
                  className="t-feature"
                  lines={["From our community gallery"]}
                />
              </div>
            </div>

            <div className={styles.galleryStrip}>
              {requiredEntries.map(([name, src]) => (
                <Link
                  key={name}
                  to="/gallery"
                  aria-label={`Open gallery: ${name}`}
                >
                  <SmartImage
                    src={src}
                    alt={prettifyFilename(name)}
                    label={prettifyFilename(name)}
                    ratio="4 / 3"
                  />
                </Link>
              ))}
            </div>

            <div className={styles.sectionFooterAction}>
              <Button to="/gallery" variant="secondary">
                Open Full Gallery
              </Button>
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  );
}

export default Home;