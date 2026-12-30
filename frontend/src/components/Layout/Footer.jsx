import { Link } from "react-router-dom";
import BrandMark from "./BrandMark";
import styles from "./Footer.module.css";

const EXPLORE_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About AAIWay & AYEG" },
  { to: "/what-we-do", label: "What We Do" },
  { to: "/blog", label: "Stories & Blog" },
  { to: "/gallery", label: "Media Gallery" },
  { to: "/contact", label: "Contact" },
];

const EVENT_LINKS = [
  { to: "/events/2027", label: "Happython 2027: Healthy Living" },
  { to: "/events/2026", label: "Happython 2026: Nutrition Startups" },
  { to: "/events/2025", label: "Happython 2025" },
  { to: "/events", label: "Full Archive (2018–2027)" },
];

const LEGAL_LINKS = [
  { to: "/terms", label: "Terms & Conditions" },
  { to: "/refund-policy", label: "Refund & Cancellation Policy" },
  { to: "/privacy-policy", label: "Privacy Policy" },
];

export function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className={`section-inverted ${styles.footer}`}>
      <div className="container">
        <div className="grid-12">
          <div className={`col-5 ${styles.brandCol}`}>
            <BrandMark inverted size="large" />
            <p className={styles.tagline}>
              AAIWay India &amp; AAIWay Young Entrepreneurs Group (AYEG),
              Indore. Empowering youth and communities through innovation,
              mentorship, and purposeful enterprise.
            </p>
            <span className="t-label-sm" style={{ color: "var(--footer-accent)" }}>
              aaiwayindia.in
            </span>
          </div>

          <div className="col-2 start-7">
            <span className={`t-label ${styles.colHeading}`}>Explore</span>
            <ul className={styles.linkList}>
              {EXPLORE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={`link-sweep ${styles.link}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-4">
            <span className={`t-label ${styles.colHeading}`}>Happython</span>
            <ul className={styles.linkList}>
              {EVENT_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={`link-sweep ${styles.link}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>&copy; {year} AAIWay India. All rights reserved.</span>

          <div className={styles.legalRow}>
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`link-sweep ${styles.linkMuted}`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <button type="button" onClick={scrollToTop} className={styles.topBtn}>
            <span>Back to top</span>
            <span aria-hidden="true">&uarr;</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;