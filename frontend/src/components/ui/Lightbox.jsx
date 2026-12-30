import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import styles from "./Lightbox.module.css";

export function Lightbox({ items = [], activeIndex = -1, onClose, onNavigate }) {
  const prefersReduced = useReducedMotion();
  const isOpen = activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      } else if (event.key === "ArrowRight" && hasMultiple) {
        onNavigate?.((activeIndex + 1) % items.length);
      } else if (event.key === "ArrowLeft" && hasMultiple) {
        onNavigate?.((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, activeIndex, items.length, hasMultiple, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption || current.alt || "Image viewer"}
          className={styles.backdrop}
          data-lenis-prevent
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose?.();
            }
          }}
        >
          <div className={styles.topBar}>
            <span className={styles.counter}>
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
              {current.category ? ` · ${current.category}` : ""}
            </span>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Close lightbox"
            >
              Close &times;
            </button>
          </div>

          <div
            className={styles.stage}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                onClose?.();
              }
            }}
          >
            {hasMultiple && (
              <button
                type="button"
                className={`${styles.navBtn} ${styles.prev}`}
                onClick={() =>
                  onNavigate?.((activeIndex - 1 + items.length) % items.length)
                }
                aria-label="Previous image"
              >
                &#8592;
              </button>
            )}

            <img
              src={current.src}
              alt={current.alt || current.caption || "AAIWay India"}
              className={styles.image}
            />

            {hasMultiple && (
              <button
                type="button"
                className={`${styles.navBtn} ${styles.next}`}
                onClick={() => onNavigate?.((activeIndex + 1) % items.length)}
                aria-label="Next image"
              >
                &#8594;
              </button>
            )}
          </div>

          <div className={styles.captionBar}>
            <span className={styles.caption}>
              {current.caption || current.alt || "AAIWay India Archive"}
            </span>
            <span className={styles.hint}>
              {hasMultiple ? "Arrow keys to browse · Esc to close" : "Esc to close"}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Lightbox;