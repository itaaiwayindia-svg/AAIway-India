import { Link } from "react-router-dom";
import { useSiteData } from "../hooks/useSiteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import {
  HAPPYTHON_EDITIONS,
  HOME_STATS,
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

const REGISTER_FORM_URL = "https://forms.gle/1pocQaRaKkYZ5xLV7";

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
  const { posts, requiredGallery, getEventPage } = useSiteData();

  useDocumentMeta({
    title: "AAIWay India — Happython 2027: Healthy Living",
    description:
      "Launching Happython 2027: Healthy Living on 1st January in loving memory of Aai. Guided by 'Atta Deep Bhava' (Be Your Own Light) — nurturing mindful nutrition, mental peace, and community wellness.",
    canonicalPath: "/",
  });

  const flagshipPage = getEventPage(2027);
  const topHeroImage = "/media/44184a74-image_574d4ecf-1024x576.jpg";
  const launchEventImage = "/media/happython-2027-launch.jpg";
  const requiredEntries = Object.entries(requiredGallery || {}).slice(0, 6);
  const recentPosts = posts.slice(0, 3);
  const featuredEditions = HAPPYTHON_EDITIONS.slice(0, 5);

  return (
    <PageTransition>
      {/* 01 · Flagship 1st January Launch Hero */}
      <section className={`section section-first ${styles.hero}`}>
        <div className="container">
          <div className={`grid-12 ${styles.launchGrid}`}>
            <div className="col-7">
              <div className={styles.launchBadgeRow}>
                <span className={styles.launchBadge}>1ST JANUARY 2027 LAUNCH</span>
                <span className="t-label">
                  10th Annual Edition &middot; Aai&rsquo;s Birthday Tribute
                </span>
              </div>

              <RevealHeading
                as="h1"
                immediate
                className="t-hero"
                lines={[
                  <>
                    <span className="hero-em-light">Launching Happython 2027</span>:
                  </>,
                  <>
                    <span className="hero-em-dark">Healthy Living</span>.
                  </>,
                ]}
              />

              <p className={styles.launchSubtitle}>
                Nourishing the Body, Calming the Mind, Empowering Life
              </p>

              <div className={styles.tributeCard}>
                <p className="t-lead">
                  On <strong>1st January 2027</strong>, as we celebrate Aai&rsquo;s
                  birthday, we honor her loving memory by turning her lifelong
                  values into action. Guided by the timeless wisdom of{" "}
                  <em>&ldquo;Atta Deep Bhava&rdquo;</em> (Be Your Own Light),
                  AAIWay India is proud to announce our 10th edition annual
                  movement: <strong>Happython 2027 &ndash; Healthy Living</strong>.
                </p>
                <p
                  className="t-body"
                  style={{ marginTop: "14px", color: "var(--muted-foreground)" }}
                >
                  Aai always taught us that true progress and service to society
                  begin with a healthy body and a peaceful mind. Throughout 2027,
                  we invite families, students, professionals, and senior
                  citizens to join us in building simple, sustainable habits.
                </p>
              </div>

              <div className={styles.heroActions}>
                <a
                  href={REGISTER_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.externalBtn}
                >
                  Register Now &rarr;
                </a>
                <Button to="/events/2027" variant="secondary">
                  Explore 2027 Roadmap
                </Button>
              </div>
            </div>

            <div className={`col-5 ${styles.philosophyCol}`}>
              <figure className={styles.tributePosterFrame}>
                <img
                  src="/media/aai-tribute-poster.jpg"
                  alt="Dedicated to the Loving Memory of Aai — On her Birthday, 1st January"
                  className={styles.tributePosterImg}
                  loading="eager"
                />
              </figure>

              <div className={styles.philosophyCard}>
                <span
                  className="t-label"
                  style={{ color: "var(--primary-text)" }}
                >
                  In Dedication &middot; 1st January
                </span>
                <h4 className="t-list-title" style={{ marginTop: "6px" }}>
                  Dedicated to the Loving Memory of Aai
                </h4>
                <p className={styles.tributeDate}>
                  On her Birthday &mdash; 1st January
                </p>
                <div className={styles.quoteBox}>
                  <blockquote>&ldquo;Atta Deep Bhava&rdquo;</blockquote>
                  <cite>&mdash; Be Your Own Light</cite>
                </div>
                <div className={styles.tributeSignoff}>
                  <span className="t-label-sm">With Gratitude</span>
                  <strong className={styles.signoffName}>
                    Yeshwant Maheshram
                  </strong>
                  <span className={styles.signoffRole}>
                    Co-founder, AAIWay India &middot;{" "}
                    <a href="tel:+917898622813" className={styles.signoffPhone}>
                      +91 7898622813
                    </a>
                  </span>
                </div>
              </div>
            </div>
          </div>
          {/* Hero Visual: Happython 2027 Banner on Top */}
          <div className={styles.heroVisual}>
            <SmartImage
              src={topHeroImage}
              alt="Happython 2027: Healthy Living — AAIWay India"
              label="Happython 2027: Healthy Living"
              ratio="16 / 9"
              priority
            />
            <div className={styles.captionRow}>
              <span className="t-label-sm">
                Happython 2027: Healthy Living &middot; 10th Annual Edition
              </span>
              <span className="t-label-sm">
                Guided by &ldquo;Atta Deep Bhava&rdquo; (Be Your Own Light)
              </span>
            </div>
          </div>

          {/* The Three Core Pillars */}
          <div className={styles.pillarsSection}>
            <div className="section-head">
              <div className="section-head-meta">
                <span className="t-label">01 / Three Core Pillars</span>
              </div>
              <div className="section-head-main">
                <h2 className="t-section">
                  Building simple, <em>sustainable</em> habits throughout 2027.
                </h2>
              </div>
            </div>

            <div className="grid-12">
              <div className={`col-4 ${styles.pillarCard}`}>
                <span className={styles.pillarNum}>01 / AHARA</span>
                <h3 className="t-list-title">Mindful Nutrition</h3>
                <p className="t-body">
                  Embracing wholesome Indian superfoods, millets, and balanced
                  everyday eating.
                </p>
              </div>

              <div className={`col-4 ${styles.pillarCard}`}>
                <span className={styles.pillarNum}>02 / DHYANA</span>
                <h3 className="t-list-title">Meditation &amp; Mental Peace</h3>
                <p className="t-body">
                  Practicing daily breathwork and mindfulness for inner calm.
                </p>
              </div>

              <div className={`col-4 ${styles.pillarCard}`}>
                <span className={styles.pillarNum}>03 / SWASTHYA</span>
                <h3 className="t-list-title">Holistic Wellness</h3>
                <p className="t-body">
                  Encouraging active living, preventive health, and community
                  well-being.
                </p>
              </div>
            </div>
          </div>

          {/* Participation Callout */}
          <div className={styles.participationCard}>
            <div className="grid-12" style={{ alignItems: "center" }}>
              <div className="col-8">
                <span className="t-label" style={{ color: "var(--primary-text)" }}>
                  Join the 2027 Movement
                </span>
                <p className="t-lead" style={{ marginTop: "6px" }}>
                  Whether you join our free wellness sessions, take part in our
                  21-day habit challenges, volunteer your expertise, or
                  contribute a small token toward our community drives, every
                  step keeps Aai&rsquo;s light shining bright.
                </p>
                <p className={styles.newYearWish}>
                  Wishing everyone a healthy, peaceful, and purposeful New Year
                  2027!
                </p>
              </div>
              <div className={`col-4 ${styles.participateActions}`}>
                <a
                  href={REGISTER_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.externalBtn}
                >
                  Register for Happython 2027 &rarr;
                </a>
                <Link to="/contact" className="link-sweep t-button">
                  Volunteer &amp; Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Flagship Spotlight: 1st January 2027 Launch Event */}
      <section className={styles.compactSection}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">02 / Flagship Initiative</span>
            </div>
            <div className="section-head-main">
              <RevealHeading
                as="h2"
                className="t-section"
                lines={[
                  <>
                    Turning ideas into <em>healthy</em>
                  </>,
                  "community ventures.",
                ]}
              />
            </div>
          </div>

          <div className={styles.flagshipCard}>
            <div className="grid-12" style={{ alignItems: "center" }}>
              <div className="col-6">
                <span className="t-label" style={{ color: "var(--primary-text)" }}>
                  1st January 2027 Launch &middot; Indore
                </span>
                <p
                  className={`t-lead ${styles.flagshipCopy}`}
                  style={{ color: "var(--foreground)" }}
                >
                  Empowering everyday health, preventive nutrition, and mindful
                  living through youth-led local initiatives.
                </p>
                <p className={`t-body ${styles.flagshipCopy}`}>
                  {extractText(flagshipPage).slice(0, 240) ||
                    "Happython 2027 brings together students, founders, clinicians, and civic mentors to co-create practical solutions for healthier households and resilient local communities."}
                </p>
                <div className={styles.flagshipActions}>
                  <Button to="/events/2027">Read 2027 Program</Button>
                  <a
                    href={REGISTER_FORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-sweep t-button"
                  >
                    Register interest / partner
                  </a>
                </div>
              </div>

              <div className="col-6">
                <SmartImage
                  src={launchEventImage}
                  alt="1st January 2027 Happython Launch Celebration"
                  label="1st January 2027 Launch Celebration"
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
      <section className={styles.compactSection}>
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
      <section className={styles.compactSection}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">03 / Capabilities</span>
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
      <section className={styles.compactSection}>
        <div className="container">
          <div className="section-head">
            <div className="section-head-meta">
              <span className="t-label">04 / Archive</span>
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
        <section className={styles.compactSection}>
          <div className="container">
            <div className="section-head">
              <div className="section-head-meta">
                <span className="t-label">05 / Journal</span>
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
        <section className={styles.compactSection}>
          <div className="container">
            <div className="section-head">
              <div className="section-head-meta">
                <span className="t-label">06 / Moments</span>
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