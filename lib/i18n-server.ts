import { notFound } from "next/navigation";
import { isLang, type Lang, makeT } from "@/lib/i18n";
import es from "@/locales/es.json";
import ar from "@/locales/ar.json";
import de from "@/locales/de.json";
import fr from "@/locales/fr.json";
import pt from "@/locales/pt.json";

/** The dictionaries are read on the server only. The browser is sent just the one language it needs. */
const DICTIONARIES: Record<Lang, Record<string, string>> = { en: {}, fr, es, ar, pt, de };

export const dictionaryOf = (lang: Lang) => DICTIONARIES[lang];
export const getT = (lang: Lang) => makeT(lang, DICTIONARIES[lang]);

/** The language of the page being rendered. An address like /nope isn't a language, so it's a 404. */
export async function routeLang(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}
