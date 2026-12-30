import { Fragment } from "react";
import { motion, useReducedMotion } from "framer-motion";
import styles from "./RevealHeading.module.css";

const EASE = [0.2, 0.7, 0.1, 1];

export function RevealHeading({
  as: Tag = "h2",
  lines,
  children,
  immediate = false,
  delay = 0,
  stagger = 0.09,
  duration = 0.9,
  className = "",
  lang,
  ...rest
}) {
  const prefersReduced = useReducedMotion();

  const items =
    Array.isArray(lines) && lines.length > 0
      ? lines
      : children !== undefined && children !== null
        ? [children]
        : [];

  const headingClass = [styles.heading, className].filter(Boolean).join(" ");

  if (prefersReduced) {
    return (
      <Tag className={headingClass} lang={lang} {...rest}>
        {items.map((line, index) => (
          <Fragment key={index}>
            <span className={styles.lineMask}>
              <span className={styles.lineInner}>{line}</span>
            </span>
            {index < items.length - 1 ? " " : null}
          </Fragment>
        ))}
      </Tag>
    );
  }

  return (
    <Tag className={headingClass} lang={lang} {...rest}>
      {items.map((line, index) => {
        const lineTransition = {
          duration,
          delay: delay + index * stagger,
          ease: EASE,
        };

        return (
          <Fragment key={index}>
            <span className={styles.lineMask}>
              <motion.span
                className={styles.lineInner}
                initial={{ y: "105%" }}
                {...(immediate
                  ? { animate: { y: "0%" } }
                  : {
                      whileInView: { y: "0%" },
                      viewport: { once: true, amount: 0.15 },
                    })}
                transition={lineTransition}
              >
                {line}
              </motion.span>
            </span>
            {index < items.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </Tag>
  );
}

export default RevealHeading;