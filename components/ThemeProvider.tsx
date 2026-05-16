"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ThemeChoice = "light" | "dark" | "system";

const STORAGE_KEY = "stss.theme";

type ThemeContextValue = {
  /** What the user picked. */
  choice: ThemeChoice;
  setChoice: (c: ThemeChoice) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Apply the user's choice to <html>:
 * - "light"  → .light class (overrides OS preference)
 * - "dark"   → .dark class (overrides OS preference)
 * - "system" → no class; CSS @media (prefers-color-scheme) takes over
 *
 * The CSS in globals.css ensures the dark Tailwind variant kicks in for BOTH
 * the .dark class AND the OS preference when no class is set — so the page
 * already looks right for "system" users without needing JS before hydration.
 */
function applyToHtml(choice: ThemeChoice) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  // Allow smooth transitions only after first paint.
  root.classList.add("theme-transitions");
  root.classList.remove("dark", "light");
  if (choice === "dark") root.classList.add("dark");
  else if (choice === "light") root.classList.add("light");
  // system → leave both off.
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // SSR uses "system" by default. The CSS handles dark-mode rendering for OS-dark users
  // before this provider has had a chance to read localStorage.
  const [choice, setChoiceState] = useState<ThemeChoice>("system");

  useEffect(() => {
    let stored: ThemeChoice = "system";
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === "light" || raw === "dark" || raw === "system") stored = raw;
    } catch {
      // ignore
    }
    setChoiceState(stored);
    applyToHtml(stored);
  }, []);

  const setChoice = useCallback((next: ThemeChoice) => {
    setChoiceState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
    applyToHtml(next);
  }, []);

  return (
    <ThemeContext.Provider value={{ choice, setChoice }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>.");
  return ctx;
}
