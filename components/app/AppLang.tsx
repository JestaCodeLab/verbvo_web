"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { api } from "@/lib/api-client";
import { LangProvider } from "@/components/marketing/LangProvider";
import { DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { readLangCookie, subscribeLang, writeLangCookie } from "@/lib/lang-cookie";

type Dictionary = Record<string, string>;

/** Changes the language everywhere (the choice is saved for the marketing pages and the next visit too). */
export function setAppLang(lang: Lang) {
  writeLangCookie(lang);
  // Emails to this person (receipts, alerts, invitations) follow the language they chose here.
  void api("auth/language", { lang });
}

// The dashboard's text is loaded only for the language in use.
// The dashboard's own text, on top of the text the sign-in and shared components already have.
const load = (lang: Lang): Promise<Dictionary> =>
  lang === "fr"
    ? Promise.all([import("@/locales/fr.json"), import("@/locales/app.fr.json")]).then(([shared, app]) => ({ ...shared.default, ...app.default }))
    : lang === "es"
      ? Promise.all([import("@/locales/es.json"), import("@/locales/app.es.json")]).then(([shared, app]) => ({ ...shared.default, ...app.default }))
      : lang === "ar"
        ? Promise.all([import("@/locales/ar.json"), import("@/locales/app.ar.json")]).then(([shared, app]) => ({ ...shared.default, ...app.default }))
        : lang === "pt"
          ? Promise.all([import("@/locales/pt.json"), import("@/locales/app.pt.json")]).then(([shared, app]) => ({ ...shared.default, ...app.default }))
          : lang === "de"
            ? Promise.all([import("@/locales/de.json"), import("@/locales/app.de.json")]).then(([shared, app]) => ({ ...shared.default, ...app.default }))
            : Promise.resolve({});

/**
 * The dashboard has no language in its address, so the language is the one saved in the cookie. The screen switches
 * once the text for it has arrived, so there is no flash of English.
 */
export function AppLangProvider({ children }: { children: React.ReactNode }) {
  const wanted = useSyncExternalStore(subscribeLang, readLangCookie, () => DEFAULT_LANG);
  const [loaded, setLoaded] = useState<{ lang: Lang; dictionary: Dictionary }>({ lang: DEFAULT_LANG, dictionary: {} });

  useEffect(() => {
    let current = true;
    load(wanted).then((dictionary) => current && setLoaded({ lang: wanted, dictionary }));
    return () => {
      current = false;
    };
  }, [wanted]);

  return (
    <LangProvider lang={loaded.lang} dictionary={loaded.dictionary} remember={false}>
      {children}
    </LangProvider>
  );
}
