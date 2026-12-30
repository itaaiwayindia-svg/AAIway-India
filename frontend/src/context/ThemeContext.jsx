import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

const STORAGE_KEY = "aaiway-theme";
const THEME_BG = {
  light: "oklch(95.5% .012 88)",
  dark: "oklch(17.5% .008 70)",
};

const ThemeContext = createContext(null);

function readSavedPreference() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function getInitialTheme() {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") {
      return attr;
    }
  }
  const saved = readSavedPreference();
  if (saved) {
    return saved;
  }
  if (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function applyThemeToDom(nextTheme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", nextTheme);
  root.style.colorScheme = nextTheme;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function runFallbackRipple(nextTheme, x, y, endRadius, onCommit) {
  const overlay = document.createElement("div");
  overlay.className = "theme-ripple-fallback";
  overlay.style.backgroundColor = THEME_BG[nextTheme] || THEME_BG.light;
  document.body.appendChild(overlay);

  const expand = overlay.animate(
    {
      clipPath: [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`,
      ],
    },
    {
      duration: 420,
      easing: "cubic-bezier(0.65, 0, 0.2, 1)",
      fill: "forwards",
    }
  );

  expand.finished
    .then(() => {
      onCommit();
      const fade = overlay.animate(
        { opacity: [1, 0] },
        { duration: 240, easing: "ease-out", fill: "forwards" }
      );
      return fade.finished;
    })
    .catch(() => {
      onCommit();
    })
    .finally(() => {
      overlay.remove();
    });
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);
  const transitionIdRef = useRef(0);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return undefined;
    }
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      if (readSavedPreference() !== null) {
        return;
      }
      const next = event.matches ? "dark" : "light";
      applyThemeToDom(next);
      setThemeState(next);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const commitTheme = useCallback(
    (nextTheme, { persist = true, origin = null } = {}) => {
      if (nextTheme !== "light" && nextTheme !== "dark") {
        return;
      }

      if (persist) {
        try {
          window.localStorage.setItem(STORAGE_KEY, nextTheme);
        } catch {
          // Ignore storage errors
        }
      }

      const applyNow = () => {
        applyThemeToDom(nextTheme);
        flushSync(() => {
          setThemeState(nextTheme);
        });
      };

      if (typeof document === "undefined") {
        applyThemeToDom(nextTheme);
        setThemeState(nextTheme);
        return;
      }

      const x =
        origin && typeof origin.x === "number"
          ? Math.round(origin.x)
          : Math.round(window.innerWidth / 2);
      const y =
        origin && typeof origin.y === "number"
          ? Math.round(origin.y)
          : Math.round(window.innerHeight / 2);

      const endRadius = Math.ceil(
        Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        )
      );

      if (typeof document.startViewTransition !== "function") {
        runFallbackRipple(nextTheme, x, y, endRadius, applyNow);
        return;
      }

      const root = document.documentElement;
      const currentId = ++transitionIdRef.current;
      root.classList.add("theme-transitioning");

      const transition = document.startViewTransition(() => {
        applyNow();
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 720,
              easing: "cubic-bezier(0.65, 0, 0.2, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          // Ignore AbortError if toggled rapidly
        });

      transition.finished
        .catch(() => {
          // Ignore AbortError
        })
        .finally(() => {
          if (transitionIdRef.current === currentId) {
            root.classList.remove("theme-transitioning");
          }
        });
    },
    []
  );

  const toggleTheme = useCallback(
    (origin = null) => {
      const nextTheme = theme === "dark" ? "light" : "dark";
      commitTheme(nextTheme, { persist: true, origin });
    },
    [theme, commitTheme]
  );

  const setTheme = useCallback(
    (nextTheme, origin = null) => {
      commitTheme(nextTheme, { persist: true, origin });
    },
    [commitTheme]
  );

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside <ThemeProvider>.");
  }
  return ctx;
}