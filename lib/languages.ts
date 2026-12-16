export const LANGUAGES = {
  en: "English",
  fr: "French",
  es: "Spanish",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  nl: "Dutch",
  pl: "Polish",
  tr: "Turkish",
  ar: "Arabic",
  hi: "Hindi",
  ja: "Japanese",
  ko: "Korean",
  zh: "Chinese (Simplified)",
  sw: "Swahili",
  yo: "Yoruba",
  tw: "Twi",
} as const;

export type LanguageCode = keyof typeof LANGUAGES;

export const isLanguage = (value: unknown): value is LanguageCode =>
  typeof value === "string" && Object.hasOwn(LANGUAGES, value);

/** The country whose flag stands for each language (where it has many, the one with the most speakers online). */
export const COUNTRY: Record<LanguageCode, string> = {
  en: "GB", fr: "FR", es: "ES", de: "DE", it: "IT", pt: "PT", nl: "NL", pl: "PL", tr: "TR", ar: "SA", hi: "IN", ja: "JP", ko: "KR", zh: "CN", sw: "KE", yo: "NG", tw: "GH",
};

/** A language's own name for itself ("Français", "Español"), which is what a visitor looks for in a language menu. */
export function nativeName(code: LanguageCode): string {
  try {
    const name = new Intl.DisplayNames([code === "zh" ? "zh-Hans" : code], { type: "language" }).of(code === "zh" ? "zh-Hans" : code);
    if (name && name.toLowerCase() !== code) return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    // Not known to this browser.
  }
  return LANGUAGES[code];
}
