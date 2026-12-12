import type { Metadata } from "next";
import { Bubble } from "@/components/Bubble";
import { Eyebrow } from "@/components/marketing/Eyebrow";
import Link from "next/link";
import { CodeTabs } from "@/components/CodeTabs";
import { CtaBand } from "@/components/marketing/CtaBand";
import { codeSamples } from "@/lib/code-samples";

export const metadata: Metadata = { title: "Developers" };

const STACKS = [
  ["api/v1", "REST API", "Any language, any backend.", true],
  ["@verbvo/sdk", "JavaScript", "Server-side JavaScript and Node.", true],
  ["@verbvo/react", "React", "Provider, hook and switcher.", false],
  ["@verbvo/next", "Next.js", "Server rendering and localised routes.", false],
  ["<script>", "Script tag", "Any website, any CMS. One line.", false],
] as const;

const REQUEST = `POST /api/v1/translate
Authorization: Bearer vb_sk_…
Content-Type: application/json

{ "to": "fr", "content": ["Add to cart"] }`;

const RESPONSE = `200 OK

{
  "translations": ["Ajouter au panier"],
  "wordsUsed": 3,
  "limitReached": false
}`;

const NOTES = [
  ["Up to 100 strings", "and 20,000 characters in one request."],
  ["Translated once.", "Text translated before is reused and doesn’t use your word allowance."],
  ["Never shows a blank.", "Over the monthly limit, new text comes back in the original language."],
  ["Keeps your markup.", "HTML tags, placeholders such as {name} and URLs come back as they were."],
];

export default function DevelopersPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <Bubble size={520} opacity={0.14} className="absolute -right-[140px] -bottom-[220px]" />
        <div className="relative mx-auto grid max-w-[1360px] items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-[88px]">
          <div>
            <Eyebrow dark>Verbvo for developers</Eyebrow>
            <h1 className="mt-3.5 mb-5 text-4xl leading-[1.06] sm:text-[56px]">Ship your app in every language.</h1>
            <p className="mb-7 text-lg leading-relaxed text-night-text">A JavaScript SDK and a REST API. Translations are cached, and your original text shows if anything goes wrong.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-[10px] bg-white px-5 py-3.5 text-[15px] font-semibold text-ink">
                Get an API key
              </Link>
              <a href="#api" className="rounded-[10px] border border-[#3a3f47] px-5 py-3.5 text-[15px] font-semibold">
                Read the docs
              </a>
            </div>
          </div>
          <CodeTabs tabs={codeSamples("https://verbvo.com")} />
        </div>
      </section>

      <section className="mx-auto max-w-[1360px] px-5 pt-[88px] pb-12 sm:px-8">
        <h2 className="mb-8 text-3xl sm:text-[40px]">Pick your stack</h2>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {STACKS.map(([tag, title, text, ready]) => (
            <div key={title} className="rounded-[14px] border border-line p-5">
              <p className="mb-3 flex items-center justify-between gap-2 font-mono text-[13px] text-gold-deep">
                {tag}
                {!ready && <span className="rounded-full bg-surface px-2 py-0.5 font-sans text-[11px] font-semibold text-muted">Soon</span>}
              </p>
              <h3 className="mb-1.5 text-lg">{title}</h3>
              <p className="text-sm leading-normal text-body">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="api" className="mx-auto max-w-[1360px] scroll-mt-6 px-5 pt-12 pb-24 sm:px-8">
        <h2 className="mb-3 text-3xl">API reference</h2>
        <p className="mb-8 max-w-2xl leading-relaxed text-body">
          One endpoint translates your text. Create a project in your dashboard, then create a key under Settings → Developers. Keep the key on your server.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {[["Request", REQUEST], ["Response", RESPONSE]].map(([title, code]) => (
            <div key={title} className="min-w-0 rounded-[14px] bg-ink p-5">
              <h3 className="mb-3 text-sm text-gold">{title}</h3>
              <pre className="overflow-x-auto font-mono text-sm leading-7 text-[#d7dbe2]">{code}</pre>
            </div>
          ))}
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {NOTES.map(([lead, rest]) => (
            <li key={lead} className="rounded-xl border border-line p-4 text-[15px] leading-normal text-body">
              <b className="text-ink">{lead}</b> {rest}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">Errors return {`{ "error": "…" }`} with status 400 (bad input), 401 (bad key), 413 (too large), 429 (busy) or 502 (translation unavailable).</p>
      </section>

      <CtaBand title="Make your first translation." text="Free API key. 2,000 words a month." action="Get an API key" />
    </>
  );
}
