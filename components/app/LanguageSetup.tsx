"use client";

import { Check, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LangFlag } from "@/components/LangFlag";
import { useLanguageName } from "@/components/app/useLanguageName";
import { useT } from "@/components/marketing/LangProvider";
import { api } from "@/lib/api-client";
import { card, primaryButton } from "@/components/styles";
import { Select } from "@/components/Select";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";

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
  initialSource: LanguageCode;
  overviewHref: string;
};

/** First-time language setup: the site's language, the languages to translate into, then a review. */
export function LanguageSetup({
  projectId,
  siteName,
  initialSource,
  overviewHref,
}: Props) {
  const t = useT();
  const name = useLanguageName();
  const STEPS = [t("Language of your site"), t("Languages to translate into"), t("Review & start")];
  const [step, setStep] = useState(1);
  const [source, setSource] = useState<LanguageCode>(initialSource);
  const [targets, setTargets] = useState<LanguageCode[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const codes = (Object.keys(LANGUAGES) as LanguageCode[]).filter(
    (c) =>
      c !== source &&
      name(c).toLowerCase().includes(search.trim().toLowerCase()),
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
      return setError(t(problem));
    }
    // A full page load, so everything shows the finished state.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/dashboard/projects/${projectId}/languages`);
  }

  return (
    <div className="mx-auto w-full max-w-[880px]">
      <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-gold-deep">
        {t("Language setup")}
      </p>
      <ol aria-label={t("Steps")} className="mb-6 grid gap-2.5 sm:grid-cols-3">
        {STEPS.map((title, i) => {
          const n = i + 1;
          return (
            <li
              key={title}
              aria-current={n === step ? "step" : undefined}
              className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 ${n === step ? "bg-card shadow-[inset_0_-3px_0_var(--color-gold)]" : ""}`}
            >
              <span
                className={`flex size-[26px] shrink-0 items-center justify-center rounded-full text-xs font-bold ${n === step ? "bg-gold" : n < step ? "bg-success text-white" : "bg-line text-muted"}`}
              >
                {n < step ? <Check size={13} aria-hidden="true" /> : n}
              </span>
              <span
                className={`text-sm font-semibold ${n <= step ? "" : "text-muted"}`}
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
              {siteName ? t("What language is {site} written in?", { site: siteName }) : t("What language is your site written in?")}
            </h1>
            <p className="mb-5 text-[15px] text-body">
              {t("This is your original language. Everything is translated from it.")}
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
                  className="flex items-center justify-between rounded-xl border-2 border-line bg-card px-4 py-3.5 text-start aria-pressed:border-ink aria-pressed:bg-gold-wash"
                >
                  <span className="flex items-center gap-3">
                    <LangFlag code={code} size={28} />
                    <span>
                      <b className="block text-[15px]">{name(code)}</b>
                      <span className="text-[13px] text-muted">{native}</span>
                    </span>
                  </span>
                  {source === code && <Check size={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
            <label className="mt-4 flex flex-wrap items-center gap-2.5 text-sm text-strong">
              {t("Another language:")}
              <Select
                aria-label={t("Other source language")}
                className="!mt-0 w-56"
                value={COMMON_SOURCES.some(([c]) => c === source) ? "" : source}
                onChange={(next) => {
                  setSource(next as LanguageCode);
                  setTargets(targets.filter((t) => t !== next));
                }}
                options={others.map((c) => ({ value: c, label: name(c), icon: <LangFlag code={c} /> }))}
              />
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="mb-2 text-[30px]">
                  {t("Which languages do you want?")}
                </h1>
                <p className="text-[15px] text-body">
                  {t("Every plan includes every language. Pick the ones your customers speak.")}
                </p>
              </div>
            </div>
            <label className="mb-4 flex items-center gap-2 rounded-[10px] border border-line-strong px-3 focus-within:outline-2 focus-within:outline-gold-deep">
              <Search size={16} aria-hidden="true" className="text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t("Search languages")}
                placeholder={t("Search languages")}
                className="h-11 min-w-0 flex-1 text-sm outline-none"
              />
            </label>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
              {t("All languages")}
            </p>
            <div className="flex flex-wrap gap-2">
              {codes.map((code) => {
                const on = targets.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setTargets(
                        on
                          ? targets.filter((t) => t !== code)
                          : [...targets, code],
                      )
                    }
                    className="min-h-10 rounded-full border border-line-strong bg-card px-3.5 text-sm font-medium disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                  >
                    {on ? "✓ " : ""}
                    {name(code)}
                  </button>
                );
              })}
              {!codes.length && (
                <p className="text-sm text-muted">{t("No language matches.")}</p>
              )}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="mb-2 text-[30px]">{t("Review and start translating")}</h1>
            <p className="mb-5 text-[15px] text-body">
              {t("Translating from {source} into {count}. You can change these later on the Languages page.", { source: "\u0000", count: targets.length === 1 ? t("{n} language", { n: 1 }) : t("{n} languages", { n: targets.length }) })
                .split("\u0000")
                .flatMap((part, i) => (i === 0 ? [part] : [<b key="source">{name(source)}</b>, part]))}
            </p>
            <ul className="mb-4 rounded-xl border border-line">
              {targets.map((code) => (
                <li
                  key={code}
                  className="flex justify-between gap-3 border-b border-line px-4 py-3 text-sm last:border-0"
                >
                  <b>{name(code)}</b>
                  <code className="font-mono text-[13px] text-strong">
                    {code}
                  </code>
                </li>
              ))}
            </ul>
            <p className="rounded-xl bg-paper px-4 py-3.5 text-sm text-body">
              {t("Words are counted once for each language, the first time a piece of text is translated.")}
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
              {t("Set up later")}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="min-h-11 px-1 text-[15px] font-semibold text-muted"
            >
              {t("← Back")}
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              disabled={step === 2 && !targets.length}
              onClick={() => setStep(step + 1)}
              className="min-h-12 rounded-[10px] bg-ink px-6 text-[15px] font-semibold text-white disabled:bg-line disabled:text-muted"
            >
              {step === 2
                ? targets.length
                  ? targets.length === 1
                    ? t("Review 1 language")
                    : t("Review {n} languages", { n: targets.length })
                  : t("Choose at least 1")
                : t("Continue")}
            </button>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={start}
              className={`${primaryButton} min-h-12 px-6 text-[15px]`}
            >
              {pending ? t("Saving…") : t("Start translating")}
            </button>
          )}
        </div>
      </section>
      <p className="mt-3.5 text-center text-[13px] text-muted">
        {t("Translations unlock once your languages are set up.")}
      </p>
    </div>
  );
}
