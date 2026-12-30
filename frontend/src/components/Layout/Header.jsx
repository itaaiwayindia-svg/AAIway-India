import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import BrandMark from "./BrandMark";
import ThemeSwitch from "./ThemeSwitch";
import Button from "../ui/Button";
import styles from "./Header.module.css";

const NAV_ITEMS = [
  { to: "/about", label: "About" },
  { to: "/what-we-do", label: "What We Do" },
  { to: "/events", label: "Events" },
  { to: "/blog", label: "Blog" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
          <BrandMark />

          <nav className={styles.nav} aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    "link-sweep",
                    styles.navLink,
                    isActive ? styles.navLinkActive : "",
                  ]
                    .filter(Boolean)
                    .join(" ")
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.actions}>
            <ThemeSwitch />
            <button
              type="button"
              className={[styles.menuBtn, menuOpen ? styles.menuBtnOpen : ""]
                .filter(Boolean)
                .join(" ")}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className={styles.menuIcon} aria-hidden="true">
                <span className={styles.menuLine} />
                <span className={styles.menuLine} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            className={styles.drawerBackdrop}
            data-lenis-prevent
            initial={prefersReduced ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.2, 0.7, 0.1, 1] }}
          >
            <div className={`container ${styles.drawerInner}`}>
              <nav aria-label="Mobile navigation">
                <ul className={styles.drawerList}>
                  {[{ to: "/", label: "Home" }, ...NAV_ITEMS].map((item, idx) => (
                    <li key={item.to} className={styles.drawerItem}>
                      <NavLink
                        to={item.to}
                        end={item.to === "/"}
                        className={({ isActive }) =>
                          [
                            styles.drawerLink,
                            "t-lead",
                            isActive ? styles.drawerLinkActive : "",
                          ]
                            .filter(Boolean)
                            .join(" ")
                        }
                      >
                        <span>{item.label}</span>
                        <span className={styles.drawerNum}>
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className={styles.drawerFooter}>
                <Button to="/events/2027" fullWidth>
                  Explore Happython 2027
                </Button>
                <div className={styles.drawerMeta}>
                  <span className="t-label">Indore, Madhya Pradesh</span>
                  <ThemeSwitch showLabel />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Header;