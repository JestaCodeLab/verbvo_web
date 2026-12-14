import type { Metadata } from "next";
import { Bubble } from "@/components/Bubble";
import { Eyebrow } from "@/components/marketing/Eyebrow";
import { MLink } from "@/components/marketing/MLink";
import { CodeTabs } from "@/components/CodeTabs";
import { CtaBand } from "@/components/marketing/CtaBand";
import { codeSamples } from "@/lib/code-samples";
import { asLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/i18n-meta";
import { getT, routeLang } from "@/lib/i18n-server";

// Every language is prerendered, so this page is static; this only silences the dev check about reading params.
export const instant = false;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return pageMeta(lang, "/developers", getT(lang)("Developers"));
}


const REQUEST = `POST /api/v1/translate
Authorization: Bearer vb_sk_…
Content-Type: application/json

{ "to": "fr", "content": ["Add to cart"] }`;

const SCRIPT = `<!-- Paste before </head> on every page -->
<script src="https://api.verbvo.com/v1/script.js"
  data-key="vb_pub_…"
  defer></script>`;

const RESPONSE = `200 OK

{
  "translations": ["Ajouter au panier"],
  "wordsUsed": 3,
  "limitReached": false
}`;


export default async function DevelopersPage({ params }: Props) {
  const t = getT(await routeLang(params));
  const stacks = [
    ["WordPress", t("WordPress plugin"), t("Upload a zip and your site is live in every language."), "/wordpress"],
    ["<script>", t("Script tag"), t("Any website, any CMS. One line."), "#script"],
    ["@jestadigital/verbvo-sdk", "JavaScript", t("Server-side JavaScript and Node."), "#api"],
    ["api/v1", "REST API", t("Any language, any backend."), "#api"],
  ] as const;
  const notes = [
    [t("Up to 100 strings"), t("and 20,000 characters in one request.")],
    [t("Translated once."), t("Text translated before is reused and doesn’t use your word allowance.")],
    [t("Never shows a blank."), t("Over your word limit, new text comes back in the original language.")],
    [t("Keeps your markup."), t("HTML tags, placeholders such as {name} and URLs come back as they were.")],
  ];
  return (
    <>
      <section className="relative overflow-hidden bg-deep text-white">
        <Bubble size={520} opacity={0.14} className="absolute -end-[140px] -bottom-[220px]" />
        <div className="relative mx-auto grid max-w-[1360px] items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-[88px]">
          <div>
            <Eyebrow dark>{t("Verbvo for developers")}</Eyebrow>
            <h1 className="mt-3.5 mb-5 text-4xl leading-[1.06] sm:text-[56px]">{t("Ship your app in every language.")}</h1>
            <p className="mb-7 text-lg leading-relaxed text-night-text">{t("A WordPress plugin, a script tag, a JavaScript SDK and a REST API. Translations are cached, and your original text shows if anything goes wrong.")}</p>
            <div className="flex flex-wrap gap-3">
              <MLink href="/signup" className="rounded-[10px] bg-white px-5 py-3.5 text-[15px] font-semibold text-brand">
                {t("Get an API key")}
              </MLink>
              <a href="#api" className="rounded-[10px] border border-[#3a3f47] px-5 py-3.5 text-[15px] font-semibold">
                {t("Read the docs")}
              </a>
            </div>
          </div>
          <CodeTabs tabs={codeSamples("https://verbvo.com")} />
        </div>
      </section>

      <section className="mx-auto max-w-[1360px] px-5 pt-[88px] pb-12 sm:px-8">
        <h2 className="mb-8 text-3xl sm:text-[40px]">{t("Pick your stack")}</h2>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {stacks.map(([tag, title, text, href]) => (
            <MLink key={title} href={href} className="block rounded-[14px] border border-line p-5 transition-colors hover:border-ink">
              <p className="mb-3 font-mono text-[13px] text-gold-deep">{tag}</p>
              <h3 className="mb-1.5 text-lg">{title}</h3>
              <p className="text-sm leading-normal text-body">{text}</p>
            </MLink>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted">{t("A website connects one way. Pick the plugin, the script tag or the API, not several.")}</p>
      </section>

      <section id="script" className="mx-auto max-w-[1360px] scroll-mt-6 px-5 pt-12 pb-12 sm:px-8">
        <h2 className="mb-3 text-3xl">{t("Script tag")}</h2>
        <p className="mb-6 max-w-2xl leading-relaxed text-body">
          {t("For sites that can’t run a plugin. Paste one line before the closing head tag. It translates the page in the visitor’s browser, with a public key that only works on your website and only fetches approved translations.")}
        </p>
        <div className="rounded-[14px] bg-deep p-5">
          <pre className="overflow-x-auto font-mono text-sm leading-7 text-[#d7dbe2]">{SCRIPT}</pre>
        </div>
        <p className="mt-4 max-w-2xl text-sm text-muted">{t("Leave something out with data-verbvo=\"ignore\". Search engines may not see translations made in the browser, so for SEO use the plugin or the SDK.")}</p>
      </section>

      <section id="api" className="mx-auto max-w-[1360px] scroll-mt-6 px-5 pt-12 pb-24 sm:px-8">
        <h2 className="mb-3 text-3xl">{t("API reference")}</h2>
        <p className="mb-8 max-w-2xl leading-relaxed text-body">
          {t("One endpoint translates your text. Create a project in your dashboard, then create a key under Settings → Developers. Keep the key on your server.")}
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {[[t("Request"), REQUEST], [t("Response"), RESPONSE]].map(([title, code]) => (
            <div key={title} className="min-w-0 rounded-[14px] bg-deep p-5">
              <h3 className="mb-3 text-sm text-gold">{title}</h3>
              <pre className="overflow-x-auto font-mono text-sm leading-7 text-[#d7dbe2]">{code}</pre>
            </div>
          ))}
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {notes.map(([lead, rest]) => (
            <li key={lead} className="rounded-xl border border-line p-4 text-[15px] leading-normal text-body">
              <b className="text-ink">{lead}</b> {rest}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">{t("Errors return {body} with status 400 (bad input), 401 (bad key), 413 (too large), 429 (busy) or 502 (translation unavailable).", { body: `{ "error": "…" }` })}</p>
      </section>

      <CtaBand title={t("Make your first translation.")} text={t("Free API key. 2,000 words, every language.")} action={t("Get an API key")} />
    </>
  );
}
