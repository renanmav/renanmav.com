"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isMounted: boolean;
};

const EXPLICIT_THEME_KEY = "theme-explicit";

const ThemeContext = createContext<ThemeContextType | null>(null);

function readExplicitTheme(): Theme | null {
  try {
    const value = localStorage.getItem(EXPLICIT_THEME_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch (e) {
    return null;
  }
}

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [explicitTheme, setExplicitTheme] = useState<Theme | null>(null);
  const [systemTheme, setSystemTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);
  const theme = explicitTheme ?? systemTheme;

  useEffect(function onMount() {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    try {
      // Older builds saved system-derived themes under "theme", so that key
      // is not an explicit choice.
      localStorage.removeItem("theme");
    } catch (e) {}

    setExplicitTheme(readExplicitTheme());
    setSystemTheme(mediaQuery.matches ? "dark" : "light");
    setMounted(true);

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(
    function applyThemeClass() {
      if (!mounted) return;
      document.documentElement.classList.toggle("dark", theme === "dark");
    },
    [mounted, theme],
  );

  function setTheme(next: Theme) {
    setExplicitTheme(next);
    try {
      localStorage.setItem(EXPLICIT_THEME_KEY, next);
    } catch (e) {}
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isMounted: mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
