"use client";

import { useEffect } from "react";
import { THEME_KEY } from "@/components/marketing/ThemeScript";

/**
 * The 404 page is drawn in the browser rather than sent as HTML, so the script that sets the theme before paint never
 * runs there. This does the same thing once the page has loaded.
 */
export function ThemeInit() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {}
    root.dataset.theme = saved === "light" || saved === "dark" ? saved : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }, []);
  return null;
}
