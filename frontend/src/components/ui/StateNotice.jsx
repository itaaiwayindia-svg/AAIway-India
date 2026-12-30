import Button from "./Button";
import styles from "./StateNotice.module.css";

export function StateNotice({
  kind = "loading",
  kicker,
  title,
  message,
  onRetry,
  actionTo,
  actionLabel,
}) {
  if (kind === "loading") {
    return (
      <div className="container">
        <div className={styles.box} role="status" aria-live="polite">
          <span className={`t-label ${styles.kicker}`}>
            {kicker || "Loading content"}
          </span>
          <div className={`${styles.skeletonLine} ${styles.skeletonWide}`} />
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonLine} style={{ maxWidth: "34ch" }} />
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className={styles.box} role={kind === "error" ? "alert" : "status"}>
        <span className={`t-label ${styles.kicker}`}>
          {kicker || (kind === "error" ? "Unable to load" : "Nothing here yet")}
        </span>
        {title && <h2 className={`t-lead ${styles.title}`}>{title}</h2>}
        {message && <p className={`t-body ${styles.message}`}>{message}</p>}
        {(onRetry || actionTo) && (
          <div className={styles.actions}>
            {onRetry && (
              <Button type="button" onClick={onRetry}>
                Try Again
              </Button>
            )}
            {actionTo && (
              <Button to={actionTo} variant={onRetry ? "secondary" : "primary"}>
                {actionLabel || "Return Home"}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default StateNotice;