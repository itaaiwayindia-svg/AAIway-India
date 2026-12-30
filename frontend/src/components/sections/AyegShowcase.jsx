import { Link } from "react-router-dom";
import { AYEG_BENEFITS } from "../../data/siteContent";
import RevealHeading from "../ui/RevealHeading";
import Button from "../ui/Button";
import styles from "./AyegShowcase.module.css";

const PILLAR_TAGS = ["Sprints", "Mentorship", "Network", "Showcase"];

const HIGHLIGHTS = [
  { label: "Flagship Platform", value: "Happython Launchpad" },
  { label: "Core Tracks", value: "Campus to Venture" },
  { label: "Community Base", value: "Indore, MP" },
];

export function AyegShowcase() {
  return (
    <section
      className={`section-inverted ${styles.band}`}
      aria-labelledby="ayeg-showcase-heading"
    >
      <div className={`container ${styles.inner}`}>
        <div className={styles.topBar}>
          <span className={styles.badge}>
            <span className={styles.badgeDot} aria-hidden="true" />
            <span>Flagship Youth Wing &middot; AYEG</span>
          </span>
          <span className={styles.metaRight}>
            AAIWay Young Entrepreneurs Group &middot; Est. Indore
          </span>
        </div>

        <div className="grid-12" style={{ alignItems: "end" }}>
          <div className={`col-4 ${styles.monogramCol}`}>
            <span className={styles.monogram} aria-hidden="true">
              AYEG
            </span>
          </div>

          <div className="col-8">
            <RevealHeading
              id="ayeg-showcase-heading"
              as="h2"
              className={`t-section ${styles.heading}`}
              lines={[
                <>
                  Where Indore&rsquo;s <em>young builders</em>
                </>,
                "turn intent into enterprise.",
              ]}
            />
            <p className={`t-intro ${styles.lead}`}>
              The AAIWay Young Entrepreneurs Group is our dedicated movement for
              student innovators and first-time founders—bridging college
              campuses, practicing mentors, and real civic challenges through
              year-round cohorts and the annual Happython stage.
            </p>
          </div>
        </div>

        <div className={styles.highlights}>
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className={styles.highlightCell}>
              <span className={styles.highlightLabel}>{item.label}</span>
              <span className={styles.highlightValue}>{item.value}</span>
            </div>
          ))}
        </div>

        <div className={styles.cardsGrid}>
          {AYEG_BENEFITS.map((benefit, index) => (
            <article key={benefit.number} className={styles.card}>
              <div className={styles.cardHead}>
                <span className={styles.cardNum}>{benefit.number}</span>
                <span className={styles.cardTag}>
                  {PILLAR_TAGS[index] || "AYEG"}
                </span>
              </div>
              <h3 className={`t-list-title ${styles.cardTitle}`}>
                {benefit.title}
              </h3>
              <p className={styles.cardDesc}>{benefit.description}</p>
            </article>
          ))}
        </div>

        <div className={styles.actionRow}>
          <div className={styles.actionButtons}>
            <Button to="/contact" variant="inverted">
              Join AYEG / Partner With Us
            </Button>
            <Link to="/about" className={`link-sweep ${styles.secondaryLink}`}>
              Explore AYEG &amp; Our Mentors
            </Link>
            <Link
              to="/events/2027"
              className={`link-sweep ${styles.secondaryLink}`}
            >
              Happython 2027 Cohort
            </Link>
          </div>
          <span className={styles.footerNote}>
            Open to students, first-time founders &amp; campus chapters
          </span>
        </div>
      </div>
    </section>
  );
}

export default AyegShowcase;