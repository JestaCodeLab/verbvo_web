/**
 * Languages for the marketing pages (English, French, Spanish). English is the source text and lives at the
 * unprefixed URLs (/pricing); the others sit under a prefix (/fr/pricing). The app itself (sign-in, dashboard) is English.
 *
 * Text is written in English in the code and looked up by that English text: t("Get started"). A language with no
 * entry for a string falls back to the English, so nothing ever renders blank.
 */
export const LOCALES = ["en", "fr", "es", "ar", "pt", "de"] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = "en";

/** The cookie that remembers the language a visitor chose (see lib/lang-cookie.ts). */
export const LANG_COOKIE = "verbvo-lang";

export const LANG_NAMES: Record<Lang, string> = { en: "English", fr: "Français", es: "Español", ar: "العربية", pt: "Português", de: "Deutsch" };

/** Languages written right to left. The page flips: text, layout and the side the sidebar is on. */
const RTL: readonly Lang[] = ["ar"];
export const dirOf = (lang: Lang): "rtl" | "ltr" => (RTL.includes(lang) ? "rtl" : "ltr");

/** The locale for formatting dates and numbers. Arabic keeps Western digits (1,000), like the prices around it. */
export const localeOf = (lang: Lang) => (lang === "en" ? "en-GB" : lang === "ar" ? "ar-u-nu-latn" : lang);

export const isLang = (value: string): value is Lang => (LOCALES as readonly string[]).includes(value);

/** Reads a route's language, falling back to English for anything unexpected. */
export const asLang = (value: string): Lang => (isLang(value) ? value : DEFAULT_LANG);

/** The pages that exist in every language. Anything else (the dashboard…) is not prefixed. */
export const MARKETING_PATHS = [
  "/",
  "/features",
  "/pricing",
  "/wordpress",
  "/developers",
  "/contact",
  "/terms",
  "/privacy",
  // Sign-in and sign-up are translated too, so these keep the visitor's language. The app itself (dashboard) is English.
  "/login",
  "/login/verify",
  "/signup",
  "/signup/verify",
  "/forgot-password",
  "/reset-password",
];

const isMarketingPath = (path: string) => MARKETING_PATHS.includes(path);

/** "/pricing" in French is "/fr/pricing". Links to pages outside the marketing site come back unchanged. */
export function localePath(lang: Lang, href: string) {
  const [, path = "", rest = ""] = /^([^#?]*)(.*)$/.exec(href) ?? [];
  if (!isMarketingPath(path || "/") || lang === DEFAULT_LANG) return href;
  return `/${lang}${path === "/" ? "" : path}${rest}`;
}

/** Splits "/fr/pricing" into the language and the unprefixed path. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const [, first = "", ...rest] = pathname.split("/");
  if (isLang(first) && first !== DEFAULT_LANG) return { lang: first, path: `/${rest.join("/")}` };
  return { lang: DEFAULT_LANG, path: pathname || "/" };
}

export type Vars = Record<string, string | number>;
export type T = {
  (text: string, vars?: Vars): string;
  /** A number written the way this language writes numbers (10,000 or 10 000). */
  n: (value: number) => string;
  lang: Lang;
};

const warned = new Set<string>();

/** Builds `t` for a language from its dictionary (English text → translation). */
export function makeT(lang: Lang, dictionary: Record<string, string> = {}): T {
  const t = ((text: string, vars?: Vars) => {
    let out = dictionary[text];
    if (out === undefined) {
      out = text;
      if (lang !== DEFAULT_LANG && process.env.NODE_ENV !== "production" && !warned.has(`${lang}:${text}`)) {
        warned.add(`${lang}:${text}`);
        console.warn(`[i18n] no ${lang} text for: ${text}`);
      }
    }
    return vars ? out.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole)) : out;
  }) as T;
  t.n = (value) => value.toLocaleString(localeOf(lang));
  t.lang = lang;
  return t;
}
