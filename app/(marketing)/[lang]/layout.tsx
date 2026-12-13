import { Suspense } from "react";
import { LanguageWelcome } from "@/components/marketing/LanguageWelcome";
import { LangProvider } from "@/components/marketing/LangProvider";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { asLang, dirOf, LOCALES } from "@/lib/i18n";
import { dictionaryOf } from "@/lib/i18n-server";

// Every language is prerendered (generateStaticParams), so pages are static. This only silences the dev check about reading params.
export const instant = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function MarketingLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = asLang((await params).lang);

  return (
    <LangProvider lang={lang} dictionary={dictionaryOf(lang)}>
      <div lang={lang} dir={dirOf(lang)} className="mk flex flex-1 flex-col">
        <Suspense fallback={<div className="h-[77px] border-b border-line" />}>
          <MarketingNav />
        </Suspense>
        <main className="w-full flex-1">{children}</main>
        <MarketingFooter lang={lang} />
        <LanguageWelcome />
      </div>
    </LangProvider>
  );
}
