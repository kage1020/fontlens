import { useEffect, useState } from "react";

type Theme = "light" | "dark";
const STORAGE_KEY = "fontlens:theme";

function initialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      className="text-xs rounded-md border border-border px-2.5 sm:px-3 py-2 sm:py-1.5 hover:bg-bg-muted"
    >
      {theme === "dark" ? "☾ Dark" : "☀ Light"}
    </button>
  );
}
