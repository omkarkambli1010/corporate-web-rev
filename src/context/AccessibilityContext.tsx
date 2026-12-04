
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { THEME_SWITCH_ENABLED } from "@/config/features.config";

type ThemeMode = "light" | "dark";

export type Saturation = "normal" | "low" | "high" | "gray";

/** Display aids. Each one is mirrored on <html> as a data-a11y-* attribute
 *  that src/styles/_accessibility.scss reacts to. */
export type DisplayPrefs = {
  highContrast: boolean;
  invert: boolean;
  saturation: Saturation;
  highlightLinks: boolean;
  textSpacing: boolean;
  lineHeight: boolean;
  hideImages: boolean;
  bigCursor: boolean;
};

export const DEFAULT_PREFS: DisplayPrefs = {
  highContrast: false,
  invert: false,
  saturation: "normal",
  highlightLinks: false,
  textSpacing: false,
  lineHeight: false,
  hideImages: false,
  bigCursor: false,
};

type AccessibilityContextValue = {
  prefs: DisplayPrefs;
  setPref: <K extends keyof DisplayPrefs>(key: K, value: DisplayPrefs[K]) => void;
  resetAll: () => void;
  theme: ThemeMode;
  fontSize: number;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  resetFontSize: () => void;
  toggleTheme: () => void;
  setLightTheme: () => void;
  setDarkTheme: () => void;
};

export const DEFAULT_FONT_SIZE = 16;
export const MIN_FONT_SIZE = 14;
export const MAX_FONT_SIZE = 22;

export const STORAGE_KEYS = {
  theme: "sbisecurities-theme",
  fontSize: "sbisecurities-font-size",
  prefs: "sbisecurities-a11y",
};

const SATURATIONS: Saturation[] = ["normal", "low", "high", "gray"];

/** Reads saved display prefs, ignoring anything that is not the right shape. */
function parsePrefs(raw: string | null): DisplayPrefs {
  const prefs = { ...DEFAULT_PREFS };
  if (!raw) return prefs;
  try {
    const saved = JSON.parse(raw) as Partial<Record<keyof DisplayPrefs, unknown>>;
    (Object.keys(DEFAULT_PREFS) as (keyof DisplayPrefs)[]).forEach((key) => {
      if (key === "saturation") {
        if (SATURATIONS.includes(saved.saturation as Saturation)) {
          prefs.saturation = saved.saturation as Saturation;
        }
      } else if (typeof saved[key] === "boolean") {
        (prefs[key] as boolean) = saved[key] as boolean;
      }
    });
  } catch {
    /* unreadable: fall back to defaults */
  }
  return prefs;
}

const AccessibilityContext =
  createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [fontSize, setFontSize] = useState<number>(DEFAULT_FONT_SIZE);
  const [prefs, setPrefs] = useState<DisplayPrefs>(DEFAULT_PREFS);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const savedTheme = window.localStorage.getItem(STORAGE_KEYS.theme);
      const savedFontSize = window.localStorage.getItem(STORAGE_KEYS.fontSize);

      if (THEME_SWITCH_ENABLED && (savedTheme === "light" || savedTheme === "dark")) {
        setTheme(savedTheme);
      }

      if (savedFontSize) {
        const parsedFontSize = Number(savedFontSize);

        if (
          Number.isFinite(parsedFontSize) &&
          parsedFontSize >= MIN_FONT_SIZE &&
          parsedFontSize <= MAX_FONT_SIZE
        ) {
          setFontSize(parsedFontSize);
        }
      }

      setPrefs(parsePrefs(window.localStorage.getItem(STORAGE_KEYS.prefs)));
      setPreferencesLoaded(true);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  /* The inline script in app/layout.tsx has already applied the saved theme
     and font size before first paint, so nothing is written to <html> until
     the saved preferences are loaded here; writing the "light" default first
     would flash the page back to light. */
  useEffect(() => {
    if (!preferencesLoaded) return;
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    // Bootstrap 5.3's own dark mode, for any Bootstrap-styled controls.
    root.setAttribute("data-bs-theme", theme);
    /* While the switch is hidden, leave a visitor's earlier choice alone. */
    if (THEME_SWITCH_ENABLED) {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    }
  }, [theme, preferencesLoaded]);

  useEffect(() => {
    if (!preferencesLoaded) return;
    document.documentElement.style.setProperty(
      "--font-size-base",
      `${fontSize}px`
    );
    /* Styles that need a different layout for enlarged text look for this. */
    if (fontSize > DEFAULT_FONT_SIZE) {
      document.documentElement.dataset.textSize = "large";
    } else {
      delete document.documentElement.dataset.textSize;
    }
    window.localStorage.setItem(STORAGE_KEYS.fontSize, String(fontSize));
  }, [fontSize, preferencesLoaded]);

  useEffect(() => {
    if (!preferencesLoaded) return;
    const root = document.documentElement;
    const flag = (name: string, on: boolean) => {
      if (on) root.setAttribute(name, "");
      else root.removeAttribute(name);
    };
    flag("data-a11y-contrast", prefs.highContrast);
    flag("data-a11y-invert", prefs.invert);
    flag("data-a11y-links", prefs.highlightLinks);
    flag("data-a11y-spacing", prefs.textSpacing);
    flag("data-a11y-lineheight", prefs.lineHeight);
    flag("data-a11y-hide-images", prefs.hideImages);
    flag("data-a11y-cursor", prefs.bigCursor);
    if (prefs.saturation === "normal") root.removeAttribute("data-a11y-saturation");
    else root.setAttribute("data-a11y-saturation", prefs.saturation);
    window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs));
  }, [prefs, preferencesLoaded]);

  const setPref = useCallback(
    <K extends keyof DisplayPrefs>(key: K, value: DisplayPrefs[K]) => {
      setPrefs((current) => ({ ...current, [key]: value }));
    },
    []
  );

  const resetAll = useCallback(() => {
    setPrefs(DEFAULT_PREFS);
    setFontSize(DEFAULT_FONT_SIZE);
  }, []);

  const increaseFontSize = useCallback(() => {
    setFontSize((currentFontSize) =>
      Math.min(currentFontSize + 2, MAX_FONT_SIZE)
    );
  }, []);

  const decreaseFontSize = useCallback(() => {
    setFontSize((currentFontSize) =>
      Math.max(currentFontSize - 2, MIN_FONT_SIZE)
    );
  }, []);

  const resetFontSize = useCallback(() => {
    setFontSize(DEFAULT_FONT_SIZE);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) => (currentTheme === "light" ? "dark" : "light"));
  }, []);

  const setLightTheme = useCallback(() => {
    setTheme("light");
  }, []);

  const setDarkTheme = useCallback(() => {
    setTheme("dark");
  }, []);

  const value = useMemo(
    () => ({
      prefs,
      setPref,
      resetAll,
      theme,
      fontSize,
      increaseFontSize,
      decreaseFontSize,
      resetFontSize,
      toggleTheme,
      setLightTheme,
      setDarkTheme,
    }),
    [
      prefs,
      setPref,
      resetAll,
      theme,
      fontSize,
      increaseFontSize,
      decreaseFontSize,
      resetFontSize,
      toggleTheme,
      setLightTheme,
      setDarkTheme,
    ]
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);

  if (!context) {
    throw new Error(
      "useAccessibility must be used inside AccessibilityProvider"
    );
  }

  return context;
}
