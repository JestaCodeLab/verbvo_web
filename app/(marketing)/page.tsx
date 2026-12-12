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
import Link from "next/link";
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

const HEADLINE = [
  {
    icon: MousePointerClick,
    title: "Visual editor",
    text: "Click any text on your live pages and edit the translation right where visitors will read it.",
  },
  {
    icon: RefreshCw,
    title: "Automatic sync",
    text: "New pages, products and price changes are detected and translated as soon as you publish them.",
  },
  {
    icon: Upload,
    title: "Import from Weglot",
    text: "Bring your existing translations across, or import XLIFF and CSV files, and keep every edit you’ve made.",
  },
];


const FEATURES = [
  {
    icon: Sparkles,
    title: "Context-aware AI",
    text: "Reads the surrounding text, so “bank” on a fishing site never becomes a financial bank.",
  },
  {
    icon: Database,
    title: "Translation memory",
    text: "Every edit you approve is remembered and reused, so the same sentence is never translated or billed twice.",
  },
  {
    icon: Search,
    title: "Multilingual SEO",
    text: "Translated URLs, hreflang tags, meta titles and sitemaps for every language.",
  },
  {
    icon: Code,
    title: "SDK & REST API",
    text: "Translate apps, backends and anything else you can render.",
  },
  {
    icon: Users,
    title: "Team review",
    text: "Invite colleagues or professional translators to approve AI output before it goes live.",
  },
  {
    icon: Globe,
    title: "Language switcher",
    text: "Add a switcher in one of four styles that take on your brand colours.",
  },
];

const FAQS: [string, string][] = [
  [
    "How is Verbvo different from Weglot?",
    "Plans include the same number of languages, but your word allowance renews every month instead of being a fixed total. Translated URLs are on every plan.",
  ],
  [
    "How is AI translation different from machine translation?",
    "Verbvo sends the surrounding text to the model along with each sentence, so terms stay consistent and sentences read naturally instead of word by word.",
  ],
  [
    "What counts as a word?",
    "Each word of your original content, counted once for every language it’s translated into. So 10,000 words in 3 languages uses 30,000. Content that hasn’t changed is never counted again.",
  ],
  [
    "Will translated pages be indexed by Google?",
    "Yes. Every language gets its own URL, hreflang tags, translated meta data and a sitemap.",
  ],
  [
    "Can I edit the AI’s translations?",
    "Always. Your edits are saved and never overwritten.",
  ],
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto flex max-w-[1360px] flex-col items-center gap-14 px-5 pt-14 pb-16 sm:px-8 lg:flex-row lg:pt-20">
        <div className="min-w-0 flex-1">
          <h1 className="text-[40px] leading-[1.05] sm:text-6xl">
            Your website, fluent in every language your customers speak.
          </h1>
          <p className="mt-5 mb-8 max-w-[520px] text-lg leading-relaxed text-body">
            Verbvo translates your whole site with context-aware AI, keeps it in
            sync as you publish, and ranks every language in search. Install the
            WordPress plugin or drop in our SDK.
          </p>
          <Link
            href="/signup"
            className={`${primaryButton} min-h-13 px-6 text-base`}
          >
            Translate my site free
          </Link>
        </div>
        <div className="w-full min-w-0 flex-1">
          <HeroDemo />
        </div>
      </section>

      <WorksWith />

      <section className="mx-auto max-w-[1360px] px-5 pt-24 pb-10 sm:px-8">
        <Eyebrow>Features</Eyebrow>
        <div className="mt-3 mb-12 flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-3xl text-3xl leading-tight sm:text-[44px]">
            Everything you need to run your site in every language.
          </h2>
          <Link href="/features" className={`${textLink} text-base`}>
            See all features →
          </Link>
        </div>
        <ul className="grid gap-6 md:grid-cols-3">
          {HEADLINE.map((f) => (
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
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white p-8">
              <span className={`flex size-11 items-center justify-center bg-gold ${bubbleShape}`}>
                <f.icon size={22} aria-hidden="true" />
              </span>
              <h3 className="mt-4 mb-2 text-[19px]">{f.title}</h3>
              <p className="text-[15px] leading-relaxed text-body">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <SeoAutopilot />

      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-[1360px] items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-2">
          <div>
            <Eyebrow dark>For developers</Eyebrow>
            <h2 className="mt-3 mb-4 text-3xl leading-tight sm:text-[44px]">
              Translate anything you can render.
            </h2>
            <p className="mb-7 text-[17px] leading-relaxed text-night-text">
              Call one function from your server, or use the REST API.
              Translations are cached, and your original text shows if anything
              goes wrong.
            </p>
            <Link
              href="/developers"
              className="inline-flex rounded-[10px] bg-white px-5 py-3.5 text-[15px] font-semibold text-ink"
            >
              Read the docs
            </Link>
          </div>
          <CodeTabs tabs={codeSamples("https://verbvo.com")} />
        </div>
      </section>

      <section
        id="pricing"
        className="mx-auto max-w-[1496px] px-5 pt-24 pb-10 text-center sm:px-8"
      >
        <Eyebrow>Pricing</Eyebrow>
        <h2 className="mt-3 mb-3.5 text-3xl leading-tight sm:text-[44px]">
          Pick your languages. Words renew monthly.
        </h2>
        <p className="mb-6 text-[17px] text-body">
          Start free with 1 language and 2,000 words a month. No card required.{" "}
          <Link href="/pricing" className={textLink}>
            Compare all plans →
          </Link>
        </p>
        <PlanCards />
      </section>

      <Faq title="Questions, answered" items={FAQS} />
      <CtaBand
        title="Take your site multilingual."
        text="Free forever: 1 language and 2,000 words a month."
      />
    </>
  );
}
