import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.2, 0.7, 0.1, 1];

export function PageTransition({
  children,
  className = "",
  lang,
  ...rest
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={className || undefined} lang={lang} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className || undefined}
      lang={lang}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE } }}
      transition={{ duration: 0.6, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export default PageTransition;