import { Link } from "react-router-dom";
import Button from "../ui/Button";
import RevealHeading from "../ui/RevealHeading";
import styles from "./ClosingContact.module.css";

export function ClosingContact() {
  return (
    <section
      className={`section-inverted ${styles.band}`}
      aria-labelledby="closing-contact-heading"
    >
      <div className="container">
        <div className="grid-12">
          <div className={`col-3 ${styles.meta}`}>
            <span className={`t-label ${styles.kicker}`}>Start a Dialogue</span>
            <span className="t-label-sm" style={{ color: "var(--footer-muted)" }}>
              AAIWay India &middot; Indore
            </span>
          </div>

          <div className="col-9">
            <RevealHeading
              id="closing-contact-heading"
              as="h2"
              className={`t-closing ${styles.heading}`}
              lines={[
                "Partner with us for",
                <>
                  <em>Happython</em> 2027.
                </>,
              ]}
            />

            <p className={`t-intro ${styles.copy}`}>
              Whether you are a young entrepreneur, college institution, mentor,
              or sponsor, let us build healthier, self-reliant communities
              together.
            </p>

            <div className={styles.actions}>
              <Button to="/contact" variant="inverted">
                Book an Appointment
              </Button>
              <Link
                to="/events/2027"
                className={`link-sweep ${styles.secondaryLink}`}
              >
                View Happython 2027 details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ClosingContact;