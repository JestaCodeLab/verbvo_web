import {
  Code,
  Database,
  Globe,
  MousePointerClick,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import { MLink } from "@/components/marketing/MLink";
import { bubbleShape } from "@/components/Bubble";
import { CodeTabs } from "@/components/CodeTabs";
import { CtaBand } from "@/components/marketing/CtaBand";
import { Eyebrow } from "@/components/marketing/Eyebrow";
import { Faq } from "@/components/marketing/Faq";
import { HeroDemo } from "@/components/marketing/HeroDemo";
import { PlanCards } from "@/components/marketing/PlanCards";
import { SeoAutopilot } from "@/components/marketing/SeoAutopilot";
import { WorksWith } from "@/components/marketing/WorksWith";
import { primaryButton, textLink } from "@/components/styles";
import { codeSamples } from "@/lib/code-samples";
import { asLang } from "@/lib/i18n";
import { getT, routeLang } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/i18n-meta";

// Every language is prerendered, so this page is static; this only silences the dev check about reading params.
export const instant = false;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMeta(asLang((await params).lang), "/");
}

export default async function HomePage({ params }: Props) {
  const lang = await routeLang(params);
  const t = getT(lang);
  const headline = [
    {
      icon: MousePointerClick,
      title: t("Visual editor"),
      text: t("Click any text on your live pages and edit the translation right where visitors will read it."),
    },
    {
      icon: RefreshCw,
      title: t("Automatic sync"),
      text: t("New pages, products and price changes are detected and translated as soon as you publish them."),
    },
    {
      icon: Upload,
      title: t("Import from Weglot"),
      text: t("Bring your existing translations across, or import XLIFF and CSV files, and keep every edit you’ve made."),
    },
  ];


  const features = [
    {
      icon: Sparkles,
      title: t("Context-aware AI"),
      text: t("Reads the surrounding text, so “bank” on a fishing site never becomes a financial bank."),
    },
    {
      icon: Database,
      title: t("Translation memory"),
      text: t("Every edit you approve is remembered and reused, so the same sentence is never translated or billed twice."),
    },
    {
      icon: Search,
      title: t("Multilingual SEO"),
      text: t("Translated URLs, hreflang tags, meta titles and sitemaps for every language."),
    },
    {
      icon: Code,
      title: t("SDK & REST API"),
      text: t("Translate apps, backends and anything else you can render."),
    },
    {
      icon: Users,
      title: t("Team review"),
      text: t("Invite colleagues or professional translators to approve AI output before it goes live."),
    },
    {
      icon: Globe,
      title: t("Language switcher"),
      text: t("Add a switcher in one of four styles that take on your brand colours."),
    },
  ];

  const faqs: [string, string][] = [
    [t("How is Verbvo different from Weglot?"), t("Every plan includes every language, and your word allowance is for the text on your site right now, not a running total. Remove a language or old text and the room comes back. Translated URLs are on every plan.")],
    [t("How is AI translation different from machine translation?"), t("Verbvo sends the surrounding text to the model along with each sentence, so terms stay consistent and sentences read naturally instead of word by word.")],
    [t("What counts as a word?"), t("Each word of your original content, counted once for every language it’s translated into. So 10,000 words in 3 languages uses 30,000. Editing, approving, or translating the same text again never uses more.")],
    [t("Will translated pages be indexed by Google?"), t("Yes. Every language gets its own URL, hreflang tags, translated meta data and a sitemap.")],
    [t("Can I edit the AI’s translations?"), t("Always. Your edits are saved and never overwritten.")],
  ];

  return (
    <>
      <section className="mx-auto flex max-w-[1360px] flex-col items-center gap-14 px-5 pt-14 pb-16 sm:px-8 lg:flex-row lg:pt-20">
        <div className="min-w-0 flex-1">
          <h1 className="text-[40px] leading-[1.05] sm:text-6xl">
            {t("Your website, fluent in every language your customers speak.")}
          </h1>
          <p className="mt-5 mb-8 max-w-[520px] text-lg leading-relaxed text-body">
            {t("Verbvo translates your whole site with context-aware AI, keeps it in sync as you publish, and ranks every language in search. Install the WordPress plugin or drop in our SDK.")}
          </p>
          <MLink
            href="/signup"
            className={`${primaryButton} min-h-13 px-6 text-base`}
          >
            {t("Translate my site free")}
          </MLink>
        </div>
        <div className="w-full min-w-0 flex-1">
          <HeroDemo />
        </div>
      </section>

      <WorksWith lang={lang} />

      <section className="mx-auto max-w-[1360px] px-5 pt-24 pb-10 sm:px-8">
        <Eyebrow>{t("Features")}</Eyebrow>
        <div className="mt-3 mb-12 flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-3xl text-3xl leading-tight sm:text-[44px]">
            {t("Everything you need to run your site in every language.")}
          </h2>
          <MLink href="/features" className={`${textLink} text-base`}>
            {t("See all features →")}
          </MLink>
        </div>
        <ul className="grid gap-6 md:grid-cols-3">
          {headline.map((f) => (
            <li key={f.title} className="rounded-2xl border border-line p-7">
              <span
                className={`mb-5 flex size-12 items-center justify-center border-4 border-gold ${bubbleShape}`}
              >
                <f.icon size={22} aria-hidden="true" />
              </span>
              <h3 className="mb-2.5 text-[22px]">{f.title}</h3>
              <p className="text-[15px] leading-relaxed text-body">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-[1360px] px-5 pt-14 pb-24 sm:px-8">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="bg-card p-8">
              <span className={`flex size-11 items-center justify-center bg-gold text-brand ${bubbleShape}`}>
                <f.icon size={22} aria-hidden="true" />
              </span>
              <h3 className="mt-4 mb-2 text-[19px]">{f.title}</h3>
              <p className="text-[15px] leading-relaxed text-body">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <SeoAutopilot lang={lang} />

      <section className="bg-deep text-white">
        <div className="mx-auto grid max-w-[1360px] items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-2">
          <div>
            <Eyebrow dark>{t("For developers")}</Eyebrow>
            <h2 className="mt-3 mb-4 text-3xl leading-tight sm:text-[44px]">
              {t("Translate anything you can render.")}
            </h2>
            <p className="mb-7 text-[17px] leading-relaxed text-night-text">
              {t("Call one function from your server, or use the REST API. Translations are cached, and your original text shows if anything goes wrong.")}
            </p>
            <MLink
              href="/developers"
              className="inline-flex rounded-[10px] bg-white px-5 py-3.5 text-[15px] font-semibold text-brand"
            >
              {t("Read the docs")}
            </MLink>
          </div>
          <CodeTabs tabs={codeSamples("https://verbvo.com")} />
        </div>
      </section>

      <section
        id="pricing"
        className="mx-auto max-w-[1496px] px-5 pt-24 pb-10 text-center sm:px-8"
      >
        <Eyebrow>{t("Pricing")}</Eyebrow>
        <h2 className="mt-3 mb-3.5 text-3xl leading-tight sm:text-[44px]">
          {t("Every language. Pay for the words you use.")}
        </h2>
        <p className="mb-6 text-[17px] text-body">
          {t("Start free with every language and 2,000 words. No card required.")}{" "}
          <MLink href="/pricing" className={textLink}>
            {t("Compare all plans →")}
          </MLink>
        </p>
        <PlanCards />
      </section>

      <Faq title={t("Questions, answered")} items={faqs} />
      <CtaBand
        title={t("Take your site multilingual.")}
        text={t("Free forever: every language and 2,000 words.")}
        action={t("Start free")}
      />
    </>
  );
}
