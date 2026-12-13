import type { Metadata } from "next";
import { type Lang, localePath, LOCALES } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { SITE_DESCRIPTION } from "@/lib/site";

/** Title, description and the hreflang links that tell search engines about the other languages of a page. */
export function pageMeta(lang: Lang, path: string, title?: string): Metadata {
  const t = getT(lang);
  const description = t(SITE_DESCRIPTION);
  return {
    ...(title ? { title } : { title: { absolute: `Verbvo · ${t("AI website translation")}` } }),
    description,
    alternates: {
      canonical: localePath(lang, path),
      languages: { ...Object.fromEntries(LOCALES.map((code) => [code, localePath(code, path)])), "x-default": path },
    },
    openGraph: { title: title ?? `Verbvo · ${t("AI website translation")}`, description, locale: lang, type: "website" },
  };
}

/** Sign-in and sign-up pages: translated title, but kept out of search results. */
export function authMeta(lang: Lang, path: string, title: string): Metadata {
  return { ...pageMeta(lang, path, title), robots: { index: false, follow: true } };
}
