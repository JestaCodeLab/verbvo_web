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
