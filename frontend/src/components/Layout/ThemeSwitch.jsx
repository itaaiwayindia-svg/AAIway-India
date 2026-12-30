import { useTheme } from "../../context/ThemeContext";
import styles from "./ThemeSwitch.module.css";

export function ThemeSwitch({ showLabel = false, className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  const handleToggle = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const origin = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    toggleTheme(origin);
  };

  return (
    <div className={[styles.wrapper, className].filter(Boolean).join(" ")}>
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={styles.switch}
        onClick={handleToggle}
      >
        <span className={styles.trackIcons} aria-hidden="true">
          <span className={styles.icon}>
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M6 1V2.2M6 9.8V11M1 6H2.2M9.8 6H11M2.46 2.46L3.31 3.31M8.69 8.69L9.54 9.54M9.54 2.46L8.69 3.31M3.31 8.69L2.46 9.54"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className={styles.icon}>
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path
                d="M9.6 7.5A4.1 4.1 0 0 1 4.5 2.4a4.2 4.2 0 1 0 5.1 5.1Z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </span>
        <span className={styles.thumb} aria-hidden="true">
          <span className={styles.ridge} />
          <span className={styles.ridge} />
          <span className={styles.ridge} />
        </span>
      </button>
      {showLabel && (
        <span className={styles.modeLabel} aria-hidden="true">
          {isDark ? "Dark" : "Light"}
        </span>
      )}
    </div>
  );
}

export default ThemeSwitch;