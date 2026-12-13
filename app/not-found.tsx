import Link from "next/link";
import { Suspense } from "react";
import { Bubble, bubbleShape } from "@/components/Bubble";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { ThemeInit } from "@/components/marketing/ThemeInit";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { NotFoundChips } from "@/components/marketing/NotFoundChips";

const LINKS = [
  [
    "01",
    "Features",
    "AI translation, the visual editor and multilingual SEO.",
    "/features",
  ],
  ["02", "Pricing", "Five plans, from Free to Enterprise.", "/pricing"],
  [
    "03",
    "WordPress plugin",
    "Install, connect and translate in minutes.",
    "/wordpress",
  ],
  ["04", "Developers", "The SDK, the REST API and the docs.", "/developers"],
];

export default function NotFound() {
  return (
    <div className="mk flex flex-1 flex-col bg-paper">
      <ThemeInit />
      <Suspense
        fallback={<div className="h-[77px] border-b border-line bg-card" />}
      >
        <MarketingNav />
      </Suspense>
      <main className="flex-1">
        <section className="relative overflow-hidden px-5 pt-[72px] pb-[88px] text-center sm:px-8">
          <Bubble
            size={420}
            opacity={0.9}
            className="absolute top-[120px] -left-[160px] max-lg:hidden"
          />
          <Bubble
            solid
            size={120}
            className="absolute top-[60px] right-[140px] max-lg:hidden"
          />
          <Bubble
            size={64}
            className="absolute top-[210px] right-[100px] max-lg:hidden"
          />

          <div className="relative mx-auto max-w-[760px]">
            <p
              aria-label="404"
              className="flex items-center justify-center font-display text-[120px] leading-none font-bold tracking-[-0.04em] sm:text-[240px]"
            >
              <span aria-hidden="true">4</span>
              <svg
                aria-hidden="true"
                viewBox="-260 -260 520 520"
                className="mx-1.5 size-[100px] flex-none sm:size-[196px]"
              >
                <path
                  d="M-201 0 A201 201 0 1 1 0 201 L-201 201 Z"
                  fill="none"
                  stroke="#FFC400"
                  strokeWidth={118}
                  strokeLinejoin="miter"
                />
                <text
                  x="0"
                  y="62"
                  textAnchor="middle"
                  fontFamily="Space Grotesk, sans-serif"
                  fontWeight="700"
                  fontSize="190"
                  fill="currentColor"
                >
                  ?
                </text>
              </svg>
              <span aria-hidden="true">4</span>
            </p>
            <p className="mt-7 mb-3 inline-flex items-center gap-2 text-sm font-bold tracking-[0.08em] text-gold-deep uppercase">
              <Bubble size={15} className="[&_path]:stroke-[130]" />
              Error 404
            </p>
            <h1 className="mb-4 text-4xl leading-[1.05] sm:text-[52px]">
              This page got lost in translation.
            </h1>
            <p className="mx-auto mb-7 max-w-[560px] text-lg leading-relaxed text-body">
              The link may be old, or the page may have moved. It isn’t here in
              any language. Start again from one of the pages below.
            </p>
            <NotFoundChips />
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="rounded-xl bg-deep px-5.5 py-3.5 text-[15px] font-semibold text-white"
              >
                Back to home
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-line-strong bg-card px-5.5 py-3.5 text-[15px] font-semibold"
              >
                Report a broken link
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1360px] px-5 pb-24 sm:px-8">
          <h2 className="mb-[18px] text-[22px]">Popular pages</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LINKS.map(([n, title, body, href]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="block h-full rounded-2xl border border-line bg-card p-[22px]"
                >
                  <span
                    className={`mb-4 flex size-10 items-center justify-center ${bubbleShape} bg-gold-tint font-display text-[15px] font-bold text-gold-deep`}
                  >
                    {n}
                  </span>
                  <h3 className="mb-1.5 text-lg">{title}</h3>
                  <p className="text-sm leading-normal text-body">{body}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
