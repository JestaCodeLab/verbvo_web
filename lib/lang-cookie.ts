import { DEFAULT_LANG, isLang, LANG_COOKIE, type Lang } from "@/lib/i18n";

/**
 * The language a visitor chose, kept for a year so every page (marketing, sign-in, the dashboard) and every visit
 * opens in it. The proxy reads it too, to send someone who types a plain address to their own language.
 */
export function readLangCookie(): Lang {
  const value = document.cookie.match(new RegExp(`(?:^|; )${LANG_COOKIE}=([^;]*)`))?.[1] ?? "";
  return isLang(value) ? value : DEFAULT_LANG;
}

export function writeLangCookie(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}
