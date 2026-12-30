import { Link } from "react-router-dom";
import styles from "./BrandMark.module.css";

export function BrandMark({
  inverted = false,
  size = "default",
  showSubline = true,
  className = "",
}) {
  const classes = [
    styles.brand,
    inverted ? styles.inverted : "",
    size === "large" ? styles.large : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Link to="/" className={classes} aria-label="AAIWay India Home">
      <span className={styles.emblem}>
        <img
          src="/media/d0ebaa98-cropped-aaiway-india-logo.jpg"
          alt=""
          width="36"
          height="36"
          className={styles.logoImg}
        />
      </span>

      <span className={styles.textStack}>
        <span className={styles.wordmarkRow}>
          <span className={styles.namePrimary}>AAIWay</span>
          <span className={styles.dot} aria-hidden="true" />
          <span className={styles.nameRegion}>India</span>
        </span>
        {showSubline && (
          <span className={styles.subline}>AYEG &middot; Indore</span>
        )}
      </span>
    </Link>
  );
}

export default BrandMark;