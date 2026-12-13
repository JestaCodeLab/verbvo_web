"use client";

import { useMemo } from "react";
import { useLang } from "@/components/marketing/LangProvider";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";

/** The name of a language written in the language the page is shown in (French → "Français" / "French" / "Francés"). */
export function useLanguageName() {
  const lang = useLang();
  return useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([lang], { type: "language" });
    } catch {
      // Older browsers: fall back to the English names.
    }
    return (code: LanguageCode) => {
      const name = names?.of(code === "zh" ? "zh-Hans" : code);
      return name ? name.charAt(0).toLocaleUpperCase(lang) + name.slice(1) : LANGUAGES[code];
    };
  }, [lang]);
}
