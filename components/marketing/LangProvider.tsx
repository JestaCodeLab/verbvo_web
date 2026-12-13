"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import { dirOf, type Lang, localePath, makeT, type T } from "@/lib/i18n";
import { writeLangCookie } from "@/lib/lang-cookie";

const Context = createContext<T>(makeT("en"));

/** Gives the client components of the marketing site their language and its text. */
/** `remember` is off in the dashboard, where the saved choice is the source of the language rather than a result of it. */
export function LangProvider({ lang, dictionary, remember = true, children }: { lang: Lang; dictionary: Record<string, string>; remember?: boolean; children: React.ReactNode }) {
  const t = useMemo(() => makeT(lang, dictionary), [lang, dictionary]);

  // The root layout is shared with the app, so it can't know the language; correct <html lang> here.
  // Opening a page in a language is a choice: remember it for the next page and the next visit.
  useEffect(() => {
    if (remember) writeLangCookie(lang);
  }, [lang, remember]);

  useEffect(() => {
    const root = document.documentElement;
    const before = { lang: root.lang, dir: root.dir };
    root.lang = lang;
    root.dir = dirOf(lang);
    return () => {
      root.lang = before.lang;
      root.dir = before.dir;
    };
  }, [lang]);

  return <Context.Provider value={t}>{children}</Context.Provider>;
}

export const useT = () => useContext(Context);
export const useLang = (): Lang => useContext(Context).lang;
/** Turns "/pricing" into the link for the page in the current language. */
export const useLocalePath = () => {
  const lang = useLang();
  return (href: string) => localePath(lang, href);
};
