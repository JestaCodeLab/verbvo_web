"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import { type Lang, localePath, makeT, type T } from "@/lib/i18n";

const Context = createContext<T>(makeT("en"));

/** Gives the client components of the marketing site their language and its text. */
export function LangProvider({ lang, dictionary, children }: { lang: Lang; dictionary: Record<string, string>; children: React.ReactNode }) {
  const t = useMemo(() => makeT(lang, dictionary), [lang, dictionary]);

  // The root layout is shared with the app, so it can't know the language; correct <html lang> here.
  useEffect(() => {
    const root = document.documentElement;
    const before = root.lang;
    root.lang = lang;
    return () => {
      root.lang = before;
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
