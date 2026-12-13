import type { Metadata } from "next";
import { MLink } from "@/components/marketing/MLink";
import { CtaBand } from "@/components/marketing/CtaBand";
import { primaryButton, secondaryButton } from "@/components/styles";
import { Eyebrow } from "@/components/marketing/Eyebrow";
import { HeroBubbles } from "@/components/marketing/HeroBubbles";
import { asLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

// Every language is prerendered, so this page is static; this only silences the dev check about reading params.
export const instant = false;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return pageMeta(lang, "/features", getT(lang)("Features"));
}

function Row({ label, title, text, points, flip, children }: { label: string; title: string; text: string; points?: string[]; flip?: boolean; children: React.ReactNode }) {
  return (
    <section className="mx-auto grid max-w-[1360px] items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:gap-16">
      <div>
        <Eyebrow>{label}</Eyebrow>
        <h2 className="mt-2.5 mb-4 text-3xl leading-tight sm:text-[38px]">{title}</h2>
        <p className="text-[17px] leading-relaxed text-body">{text}</p>
        {points && (
          <ul className="mt-5 list-disc pl-5 leading-8 text-strong">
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

const panel = "rounded-[18px] border border-edge bg-card shadow-[0_24px_60px_-32px_rgba(14,17,22,0.3)]";
const tag = "mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted";


export default async function FeaturesPage({ params }: Props) {
  const t = getT(await routeLang(params));
  const more = [
    [t("Team roles"), t("Owners, admins, translators and viewers, each limited to their languages.")],
    [t("Translation memory"), t("Repeated text is reused and never billed twice.")],
    [t("Webhooks"), t("Get notified when translations finish or are approved.")],
    [t("Language switcher"), t("Four styles that take on your brand colours.")],
    [t("Visitor redirect"), t("Suggest the right language from the visitor’s browser.")],
    [t("Images per language"), t("Swap banners and screenshots for each market.")],
    [t("Exclusions"), t("Keep pages, sections or words in the original language.")],
    [t("Import & export"), t("XLIFF and CSV, plus a one-step import from Weglot.")],
    ];
  return (
    <>
      <section className="relative mx-auto max-w-[920px] px-5 pt-16 pb-14 text-center sm:px-8 lg:pt-[88px]">
        <HeroBubbles />
        <Eyebrow>{t("Features")}</Eyebrow>
        <h1 className="mt-3.5 mb-5 text-4xl leading-[1.06] sm:text-6xl">{t("Everything you need to run a multilingual website.")}</h1>
        <p className="mx-auto mb-8 max-w-[680px] text-lg leading-relaxed text-body">{t("Translation, editing, SEO and team review in one place, and it keeps working as your site changes.")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <MLink href="/signup" className={primaryButton}>
            {t("Start free")}
          </MLink>
          <MLink href="/pricing" className={secondaryButton}>
            {t("See pricing")}
          </MLink>
        </div>
      </section>

      <Row
        label={t("AI translation")}
        title={t("Translates the meaning, not just the words.")}
        text={t("Verbvo reads the surrounding text before it translates a sentence, so product names, slogans and button labels come out the way a native speaker would write them.")}
        points={[t("Edit any line yourself"), t("Approve what you’re happy with"), t("Approved edits are saved and reused everywhere")]}
      >
        <div className={`${panel} p-6`}>
          <p className={tag}>{t("English")}</p>
          <p className="mb-3.5 rounded-[10px] bg-paper px-3.5 py-3">Sleep warmer, waste less.</p>
          <p className={tag}>{t("French")}</p>
          <p className="mb-3.5 rounded-[10px] border-2 border-ink px-3.5 py-3" lang="fr">
            Dormez au chaud, gaspillez moins.
          </p>
          <div className="flex gap-2 text-[13px] font-semibold">
            <span className="rounded-lg bg-success-solid px-3 py-2 text-white">{t("Approve")}</span>
            <span className="rounded-lg bg-surface px-3 py-2">{t("Save draft")}</span>
          </div>
        </div>
      </Row>

      <Row flip label={t("Visual editor")} title={t("Fix a translation right where you see it.")} text={t("Browse your translated site, click any text and change it. No spreadsheets, no hunting for the right string, and your change goes live everywhere that text appears.")}>
        <div className={`${panel} overflow-hidden`}>
          <p className="border-b border-line bg-surface px-4 py-2.5 font-mono text-xs text-muted">nordicgoods.com/fr/</p>
          <div className="p-7">
            <p className="inline-block rounded font-display text-2xl font-bold outline-2 outline-offset-4 outline-ink outline-dashed" lang="fr">
              Plaids en laine, tissés lentement.
            </p>
            <div className="mt-4 ml-6 max-w-[280px] rounded-xl bg-deep p-3.5 text-sm text-white">
              <p className="mb-1.5 text-xs text-[#a9afb9]">{t("Edit French")}</p>
              <p className="mb-2.5 rounded-lg border border-[#3a3f47] bg-night px-2.5 py-2">Plaids en laine, tissés sans hâte.</p>
              <span className="inline-block rounded-md bg-gold px-3 py-1.5 font-semibold text-brand">{t("Save")}</span>
              <span className="px-3 text-night-text">{t("Cancel")}</span>
            </div>
          </div>
        </div>
      </Row>

      <Row
        label={t("Multilingual SEO")}
        title={t("Rank in every language you publish.")}
        text={t("Search engines see each language as a real, indexable page, set up for you on every plan.")}
        points={[t("Translated URLs: /fr/plaids-en-laine"), t("hreflang tags and a sitemap per language"), t("Translated titles, descriptions and image alt text")]}
      >
        <div className="flex flex-col gap-3.5">
          <div className={`${panel} p-5`} lang="fr">
            <p className="text-[13px] text-success">nordicgoods.com › fr › plaids-en-laine</p>
            <p className="my-1 text-xl text-serp">Plaids en laine islandaise | Nordic Goods</p>
            <p className="text-sm leading-normal text-body">Plaids tissés en petites séries, en laine non teinte. Livraison gratuite dès 50 €.</p>
          </div>
          <pre className="overflow-x-auto rounded-[14px] bg-deep p-4 font-mono text-[13px] leading-7 text-[#d7dbe2]">{`<link rel="alternate" hreflang="en" href="/blankets">
<link rel="alternate" hreflang="fr" href="/fr/plaids-en-laine">
<link rel="alternate" hreflang="de" href="/de/wolldecken">`}</pre>
        </div>
      </Row>

      <Row flip label={t("Always in sync")} title={t("Publish once. Every language updates.")} text={t("New posts, products and price changes are picked up as soon as they go live. Your team approves what matters, and everything else is translated automatically.")}>
        <ul className={`${panel} flex flex-col gap-3.5 p-5 text-sm`}>
          {[
            ["+", "bg-gold-tint text-gold-deep", t("New page found: /blog/winter-care-guide"), t("Translated into 5 languages · 4 min ago")],
            ["✓", "bg-success-tint text-success", t("Ama O. approved 86 French strings"), t("1 hour ago")],
            ["!", "bg-warn-tint text-warn", t("Price changed on /products/alda-throw"), t("Updated in all languages · Yesterday")],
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
        <h2 className="mb-8 text-3xl sm:text-4xl">{t("And everything else you’d expect")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {more.map(([title, text]) => (
            <div key={title} className="rounded-[14px] border border-line p-5">
              <h3 className="mb-1.5 text-[17px]">{title}</h3>
              <p className="text-sm leading-normal text-body">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaBand title={t("See it on your own site.")} text={t("Free forever: every language and 2,000 words.")} action={t("Start free")} />
    </>
  );
}
