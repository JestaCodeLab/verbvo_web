"use client";

import { Check, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { card, primaryButton, textLink } from "@/components/styles";
import { Select } from "@/components/Select";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { PLANS } from "@/lib/plans";

const STEPS = [
  "Language of your site",
  "Languages to translate into",
  "Review & start",
];
const COMMON_SOURCES: [LanguageCode, string][] = [
  ["en", "English"],
  ["fr", "Français"],
  ["es", "Español"],
  ["pt", "Português"],
  ["ar", "العربية"],
  ["sw", "Kiswahili"],
];

type Props = {
  projectId: string;
  siteName: string;
  planName: string;
  limit: number;
  initialSource: LanguageCode;
  overviewHref: string;
};

/** First-time language setup: the site's language, the languages to translate into, then a review. */
export function LanguageSetup({
  projectId,
  siteName,
  planName,
  limit,
  initialSource,
  overviewHref,
}: Props) {
  const [step, setStep] = useState(1);
  const [source, setSource] = useState<LanguageCode>(initialSource);
  const [targets, setTargets] = useState<LanguageCode[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const atLimit = targets.length >= limit;
  const unlimited = limit === Infinity;

  const codes = (Object.keys(LANGUAGES) as LanguageCode[]).filter(
    (c) =>
      c !== source &&
      LANGUAGES[c].toLowerCase().includes(search.trim().toLowerCase()),
  );
  const others = (Object.keys(LANGUAGES) as LanguageCode[]).filter(
    (c) => !COMMON_SOURCES.some(([code]) => code === c),
  );

  async function start() {
    setPending(true);
    const { error: problem } = await api(
      `projects/${projectId}/languages/setup`,
      { sourceLang: source, targetLangs: targets },
    );
    if (problem) {
      setPending(false);
      return setError(problem);
    }
    // A full page load, so everything shows the finished state.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/dashboard/projects/${projectId}/languages`);
  }

  return (
    <div className="mx-auto w-full max-w-[880px]">
      <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-gold-deep">
        Language setup
      </p>
      <ol aria-label="Steps" className="mb-6 grid gap-2.5 sm:grid-cols-3">
        {STEPS.map((title, i) => {
          const n = i + 1;
          return (
            <li
              key={title}
              aria-current={n === step ? "step" : undefined}
              className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 ${n === step ? "bg-white shadow-[inset_0_-3px_0_var(--color-gold)]" : ""}`}
            >
              <span
                className={`flex size-[26px] shrink-0 items-center justify-center rounded-full text-xs font-bold ${n === step ? "bg-gold" : n < step ? "bg-success text-white" : "bg-line text-muted"}`}
              >
                {n < step ? <Check size={13} aria-hidden="true" /> : n}
              </span>
              <span
                className={`text-sm font-semibold ${n <= step ? "" : "text-[#8a8a8a]"}`}
              >
                {title}
              </span>
            </li>
          );
        })}
      </ol>

      <section className={`${card} rounded-[18px] p-6 sm:p-8`}>
        {step === 1 && (
          <>
            <h1 className="mb-2 text-[30px]">
              What language is {siteName ? <>{siteName}</> : "your site"}{" "}
              written in?
            </h1>
            <p className="mb-5 text-[15px] text-body">
              This is your original language. Everything is translated from it.
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {COMMON_SOURCES.map(([code, native]) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={source === code}
                  onClick={() => {
                    setSource(code);
                    setTargets(targets.filter((t) => t !== code));
                  }}
                  className="flex items-center justify-between rounded-xl border-2 border-line bg-white px-4 py-3.5 text-left aria-pressed:border-ink aria-pressed:bg-gold-wash"
                >
                  <span>
                    <b className="block text-[15px]">{LANGUAGES[code]}</b>
                    <span className="text-[13px] text-muted">{native}</span>
                  </span>
                  {source === code && <Check size={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
            <label className="mt-4 flex flex-wrap items-center gap-2.5 text-sm text-[#3a3f47]">
              Another language:
              <Select
                aria-label="Other source language"
                className="!mt-0 w-56"
                value={COMMON_SOURCES.some(([c]) => c === source) ? "" : source}
                onChange={(next) => {
                  setSource(next as LanguageCode);
                  setTargets(targets.filter((t) => t !== next));
                }}
                options={others.map((c) => ({ value: c, label: LANGUAGES[c] }))}
              />
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="mb-2 text-[30px]">
                  Which languages do you want?
                </h1>
                <p className="text-[15px] text-body">
                  Your <b>{planName}</b> plan includes{" "}
                  {unlimited ? "unlimited" : `up to ${limit}`} translated{" "}
                  {limit === 1 ? "language" : "languages"}.
                </p>
              </div>
              {!unlimited && (
                <div className="text-right">
                  <p className="font-display text-[28px] font-bold">
                    {targets.length}{" "}
                    <span className="text-base text-muted">of {limit}</span>
                  </p>
                  <div className="mt-1.5 h-1.5 w-40 rounded-full bg-[#eeeee8]">
                    <div
                      className="h-full rounded-full bg-gold"
                      style={{
                        width: `${Math.min(100, (targets.length / limit) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
            <label className="mb-4 flex items-center gap-2 rounded-[10px] border border-line-strong px-3 focus-within:outline-2 focus-within:outline-gold-deep">
              <Search size={16} aria-hidden="true" className="text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search languages"
                placeholder="Search languages"
                className="h-11 min-w-0 flex-1 text-sm outline-none"
              />
            </label>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
              All languages
            </p>
            <div className="flex flex-wrap gap-2">
              {codes.map((code) => {
                const on = targets.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={on}
                    disabled={!on && atLimit}
                    onClick={() =>
                      setTargets(
                        on
                          ? targets.filter((t) => t !== code)
                          : [...targets, code],
                      )
                    }
                    className="min-h-10 rounded-full border border-line-strong bg-white px-3.5 text-sm font-medium disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-[#a0a0a0] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                  >
                    {on ? "✓ " : ""}
                    {LANGUAGES[code]}
                  </button>
                );
              })}
              {!codes.length && (
                <p className="text-sm text-muted">No language matches.</p>
              )}
            </div>
            {atLimit && !unlimited && (
              <p className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink bg-gold-wash px-4 py-3.5 text-sm">
                <span>
                  You’ve chosen all {limit}{" "}
                  {limit === 1 ? "language" : "languages"} on {planName}. Need
                  more?
                  {limit >= PLANS.pro.languages && (
                    <>
                      {" "}
                      <b>Enterprise</b> has no language limit.
                    </>
                  )}
                </span>
                <Link
                  href={
                    limit >= PLANS.pro.languages
                      ? "/contact"
                      : "/dashboard/settings/billing"
                  }
                  className={textLink}
                >
                  {limit >= PLANS.pro.languages
                    ? "Talk to sales →"
                    : "Upgrade plan →"}
                </Link>
              </p>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="mb-2 text-[30px]">Review and start translating</h1>
            <p className="mb-5 text-[15px] text-body">
              Translating from <b>{LANGUAGES[source]}</b> into {targets.length}{" "}
              {targets.length === 1 ? "language" : "languages"}. You can change
              these later on the Languages page.
            </p>
            <ul className="mb-4 rounded-xl border border-line">
              {targets.map((code) => (
                <li
                  key={code}
                  className="flex justify-between gap-3 border-b border-line px-4 py-3 text-sm last:border-0"
                >
                  <b>{LANGUAGES[code]}</b>
                  <code className="font-mono text-[13px] text-[#3a3f47]">
                    {code}
                  </code>
                </li>
              ))}
            </ul>
            <p className="rounded-xl bg-[#f7f7f4] px-4 py-3.5 text-sm text-body">
              Words are counted once for each language, the first time a piece
              of text is translated.
            </p>
          </>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
          {step === 1 ? (
            <Link
              href={overviewHref}
              className="min-h-11 px-1 py-3 text-[15px] font-semibold text-muted"
            >
              Set up later
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="min-h-11 px-1 text-[15px] font-semibold text-muted"
            >
              ← Back
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              disabled={step === 2 && !targets.length}
              onClick={() => setStep(step + 1)}
              className="min-h-12 rounded-[10px] bg-ink px-6 text-[15px] font-semibold text-white disabled:bg-line disabled:text-[#8a8a8a]"
            >
              {step === 2
                ? targets.length
                  ? `Review ${targets.length} ${targets.length === 1 ? "language" : "languages"}`
                  : "Choose at least 1"
                : "Continue"}
            </button>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={start}
              className={`${primaryButton} min-h-12 px-6 text-[15px]`}
            >
              {pending ? "Saving…" : "Start translating"}
            </button>
          )}
        </div>
      </section>
      <p className="mt-3.5 text-center text-[13px] text-muted">
        Translations unlock once your languages are set up.
      </p>
    </div>
  );
}
