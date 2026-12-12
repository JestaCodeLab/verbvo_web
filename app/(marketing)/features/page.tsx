import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/marketing/CtaBand";
import { primaryButton, secondaryButton } from "@/components/styles";
import { Eyebrow } from "@/components/marketing/Eyebrow";
import { HeroBubbles } from "@/components/marketing/HeroBubbles";

export const metadata: Metadata = { title: "Features" };

function Row({ label, title, text, points, flip, children }: { label: string; title: string; text: string; points?: string[]; flip?: boolean; children: React.ReactNode }) {
  return (
    <section className="mx-auto grid max-w-[1360px] items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:gap-16">
      <div>
        <Eyebrow>{label}</Eyebrow>
        <h2 className="mt-2.5 mb-4 text-3xl leading-tight sm:text-[38px]">{title}</h2>
        <p className="text-[17px] leading-relaxed text-body">{text}</p>
        {points && (
          <ul className="mt-5 list-disc pl-5 leading-8 text-[#3a3f47]">
            {points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </div>
      <div className={`min-w-0 ${flip ? "lg:order-first" : ""}`}>{children}</div>
    </section>
  );
}

const panel = "rounded-[18px] border border-[#e2e2db] bg-white shadow-[0_24px_60px_-32px_rgba(14,17,22,0.3)]";
const tag = "mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted";

const MORE = [
  ["Team roles", "Owners, admins, translators and viewers, each limited to their languages."],
  ["Translation memory", "Repeated text is reused and never billed twice."],
  ["Webhooks", "Get notified when translations finish or are approved."],
  ["Language switcher", "Four styles that take on your brand colours."],
  ["Visitor redirect", "Suggest the right language from the visitor’s browser."],
  ["Images per language", "Swap banners and screenshots for each market."],
  ["Exclusions", "Keep pages, sections or words in the original language."],
  ["Import & export", "XLIFF and CSV, plus a one-step import from Weglot."],
];

export default function FeaturesPage() {
  return (
    <>
      <section className="relative mx-auto max-w-[920px] px-5 pt-16 pb-14 text-center sm:px-8 lg:pt-[88px]">
        <HeroBubbles />
        <Eyebrow>Features</Eyebrow>
        <h1 className="mt-3.5 mb-5 text-4xl leading-[1.06] sm:text-6xl">Everything you need to run a multilingual website.</h1>
        <p className="mx-auto mb-8 max-w-[680px] text-lg leading-relaxed text-body">Translation, editing, SEO and team review in one place, and it keeps working as your site changes.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/signup" className={primaryButton}>
            Start free
          </Link>
          <Link href="/pricing" className={secondaryButton}>
            See pricing
          </Link>
        </div>
      </section>

      <Row
        label="AI translation"
        title="Translates the meaning, not just the words."
        text="Verbvo reads the surrounding text before it translates a sentence, so product names, slogans and button labels come out the way a native speaker would write them."
        points={["Edit any line yourself", "Approve what you’re happy with", "Approved edits are saved and reused everywhere"]}
      >
        <div className={`${panel} p-6`}>
          <p className={tag}>English</p>
          <p className="mb-3.5 rounded-[10px] bg-paper px-3.5 py-3">Sleep warmer, waste less.</p>
          <p className={tag}>French</p>
          <p className="mb-3.5 rounded-[10px] border-2 border-ink px-3.5 py-3" lang="fr">
            Dormez au chaud, gaspillez moins.
          </p>
          <div className="flex gap-2 text-[13px] font-semibold">
            <span className="rounded-lg bg-success px-3 py-2 text-white">Approve</span>
            <span className="rounded-lg bg-surface px-3 py-2">Save draft</span>
          </div>
        </div>
      </Row>

      <Row flip label="Visual editor" title="Fix a translation right where you see it." text="Browse your translated site, click any text and change it. No spreadsheets, no hunting for the right string, and your change goes live everywhere that text appears.">
        <div className={`${panel} overflow-hidden`}>
          <p className="border-b border-line bg-surface px-4 py-2.5 font-mono text-xs text-muted">nordicgoods.com/fr/</p>
          <div className="p-7">
            <p className="inline-block rounded font-display text-2xl font-bold outline-2 outline-offset-4 outline-ink outline-dashed" lang="fr">
              Plaids en laine, tissés lentement.
            </p>
            <div className="mt-4 ml-6 max-w-[280px] rounded-xl bg-ink p-3.5 text-sm text-white">
              <p className="mb-1.5 text-xs text-[#a9afb9]">Edit French</p>
              <p className="mb-2.5 rounded-lg border border-[#3a3f47] bg-night px-2.5 py-2">Plaids en laine, tissés sans hâte.</p>
              <span className="inline-block rounded-md bg-gold px-3 py-1.5 font-semibold text-ink">Save</span>
              <span className="px-3 text-night-text">Cancel</span>
            </div>
          </div>
        </div>
      </Row>

      <Row
        label="Multilingual SEO"
        title="Rank in every language you publish."
        text="Search engines see each language as a real, indexable page, set up for you on every plan."
        points={["Translated URLs: /fr/plaids-en-laine", "hreflang tags and a sitemap per language", "Translated titles, descriptions and image alt text"]}
      >
        <div className="flex flex-col gap-3.5">
          <div className={`${panel} p-5`} lang="fr">
            <p className="text-[13px] text-success">nordicgoods.com › fr › plaids-en-laine</p>
            <p className="my-1 text-xl text-[#1a3fb0]">Plaids en laine islandaise | Nordic Goods</p>
            <p className="text-sm leading-normal text-body">Plaids tissés en petites séries, en laine non teinte. Livraison gratuite dès 50 €.</p>
          </div>
          <pre className="overflow-x-auto rounded-[14px] bg-ink p-4 font-mono text-[13px] leading-7 text-[#d7dbe2]">{`<link rel="alternate" hreflang="en" href="/blankets">
<link rel="alternate" hreflang="fr" href="/fr/plaids-en-laine">
<link rel="alternate" hreflang="de" href="/de/wolldecken">`}</pre>
        </div>
      </Row>

      <Row flip label="Always in sync" title="Publish once. Every language updates." text="New posts, products and price changes are picked up as soon as they go live. Your team approves what matters, and everything else is translated automatically.">
        <ul className={`${panel} flex flex-col gap-3.5 p-5 text-sm`}>
          {[
            ["+", "bg-gold-tint text-gold-deep", "New page found: /blog/winter-care-guide", "Translated into 5 languages · 4 min ago"],
            ["✓", "bg-success-tint text-success", "Ama O. approved 86 French strings", "1 hour ago"],
            ["!", "bg-warn-tint text-warn", "Price changed on /products/alda-throw", "Updated in all languages · Yesterday"],
          ].map(([mark, colour, title, when]) => (
            <li key={title} className="flex gap-3">
              <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-full font-bold ${colour}`}>
                {mark}
              </span>
              <span>
                <b>{title}</b>
                <span className="block text-muted">{when}</span>
              </span>
            </li>
          ))}
        </ul>
      </Row>

      <section className="mx-auto max-w-[1360px] px-5 pt-16 pb-24 sm:px-8">
        <h2 className="mb-8 text-3xl sm:text-4xl">And everything else you’d expect</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MORE.map(([title, text]) => (
            <div key={title} className="rounded-[14px] border border-line p-5">
              <h3 className="mb-1.5 text-[17px]">{title}</h3>
              <p className="text-sm leading-normal text-body">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaBand title="See it on your own site." text="Free forever: 1 language and 2,000 words a month." />
    </>
  );
}
