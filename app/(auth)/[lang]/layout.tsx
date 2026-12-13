import { LangProvider } from "@/components/marketing/LangProvider";
import { asLang, dirOf, LOCALES } from "@/lib/i18n";
import { dictionaryOf } from "@/lib/i18n-server";

// Every language is prerendered, so these pages are static; this only silences the dev check about reading params.
export const instant = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function AuthLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = asLang((await params).lang);
  return (
    <LangProvider lang={lang} dictionary={dictionaryOf(lang)}>
      <div lang={lang} dir={dirOf(lang)} className="relative flex flex-1 bg-paper">
        {children}
      </div>
    </LangProvider>
  );
}
