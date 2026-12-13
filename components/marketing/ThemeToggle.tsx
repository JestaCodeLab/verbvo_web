"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { THEME_KEY } from "@/components/marketing/ThemeScript";

const root = () => document.documentElement;

function subscribe(onChange: () => void) {
  const watcher = new MutationObserver(onChange);
  watcher.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => watcher.disconnect();
}

/** Switches the marketing pages between light and dark. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const t = useT();
  const dark = useSyncExternalStore(subscribe, () => root().dataset.theme === "dark", () => false);

  function toggle() {
    const next = dark ? "light" : "dark";
    root().dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode: the choice just lasts for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={t("Dark mode")}
      title={t("Dark mode")}
      className={`flex size-11 items-center justify-center rounded-lg hover:bg-surface ${className}`}
    >
      {dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
    </button>
  );
}
