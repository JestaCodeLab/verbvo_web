"use client";

import { MLink } from "@/components/marketing/MLink";
import { useT } from "@/components/marketing/LangProvider";
import { useState } from "react";
import { Bubble } from "@/components/Bubble";
import { LANGUAGES } from "@/lib/languages";
import { money, PLANS, PRICED_PLANS, type PlanId } from "@/lib/plans";
import { Slider } from "@/components/Slider";
import { PlanCards } from "./PlanCards";

const MAX_LANGUAGES = Object.keys(LANGUAGES).length;
const MIN_WORDS = 1_000;
const MAX_WORDS = 1_000_000;

/** Slider position (0–100) to a number of words, on a log scale, rounded to a friendly number. */
function wordsAt(position: number) {
  const raw =
    MIN_WORDS * 10 ** ((Math.log10(MAX_WORDS / MIN_WORDS) * position) / 100);
  const step = raw < 10_000 ? 100 : raw < 100_000 ? 1_000 : 10_000;
  return Math.min(
    MAX_WORDS,
    Math.max(MIN_WORDS, Math.round(raw / step) * step),
  );
}

/** The cheapest plan with room for the words, or Enterprise when none has. A plan covers one website. */
function recommend(words: number, languages: number): PlanId {
  const need = words * languages;
  return PRICED_PLANS.find((id) => PLANS[id].words >= need) ?? "enterprise";
}

/** The plan finder, and the plan cards under it with the suggested plan marked. */
export function PlanExplorer() {
  const t = useT();
  const n = t.n;
  const [position, setPosition] = useState(33);
  const [languages, setLanguages] = useState(2);

  const words = wordsAt(position);
  const need = words * languages;
  const plan = recommend(words, languages);
  const enterprise = plan === "enterprise";
  const p = PLANS[plan];

  function seePlan() {
    document.getElementById("plans")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }

  return (
    <>
      <div className="mx-auto mb-14 grid max-w-[1240px] gap-5 text-left lg:grid-cols-[1fr_340px]">
        <div className="rounded-[20px] border border-line bg-card p-6 shadow-[0_24px_60px_-32px_rgba(14,17,22,0.25)] sm:p-9">
          <h2 className="mb-7 text-3xl sm:text-[38px]">
            {t("Find your plan in 2 moves")}
          </h2>
          <div className="flex flex-col gap-8">
            <Slider
              label={t("Words on each website")}
              shown={position >= 100 ? `${n(MAX_WORDS)}+` : n(words)}
              min={0}
              max={100}
              value={position}
              onChange={setPosition}
              from={n(MIN_WORDS)}
              to={`${n(MAX_WORDS)}+`}
              valueText={t("{n} words", { n: n(words) })}
            />
            <Slider
              label={t("Languages to translate into")}
              shown={String(languages)}
              min={1}
              max={MAX_LANGUAGES}
              value={languages}
              onChange={setLanguages}
              from="1"
              to={String(MAX_LANGUAGES)}
              valueText={languages === 1 ? t("{n} language", { n: languages }) : t("{n} languages", { n: languages })}
            />
          </div>
          <p className="mt-7 text-[15px] leading-relaxed text-muted">
            {t("Words are counted once for each language, so a site with 10,000 words in 3 languages uses 30,000. Each plan covers one website, and another website gets its own plan and its own words. Not sure how many words you have? Start free and we’ll count them for you.")}
          </p>
        </div>

        <div
          className="relative flex flex-col overflow-hidden rounded-[20px] bg-deep p-7 text-white sm:p-8"
          aria-live="polite"
        >
          <Bubble
            size={260}
            opacity={0.14}
            className="absolute -right-20 -bottom-24"
          />
          <p className="relative text-sm font-bold tracking-[0.12em] text-gold uppercase">
            {t("Your plan")}
          </p>
          <p className="relative mt-3 font-display text-[44px] leading-none font-bold uppercase">
            {p?.name ?? "Enterprise"}
          </p>
          <p className="relative mt-5 font-display text-3xl font-bold">
            {enterprise ? (
              t("Custom")
            ) : plan === "free" ? (
              <>
                $0{" "}
                <span className="text-base font-normal text-night-text">
                  {t("forever")}
                </span>
              </>
            ) : (
              <>
                {money(PLANS[plan].monthly)}{" "}
                <span className="text-base font-normal text-night-text">
                  {t("/ month")}
                </span>
              </>
            )}
          </p>
          {!enterprise && plan !== "free" && (
            <p className="relative mt-1 text-[13px] text-night-text">
              {t("or {price} a year, 15% off", { price: money(PLANS[plan].yearly) })}
            </p>
          )}
          <p className="relative mt-5 text-[17px] leading-snug">
            {t("About {n} translated words.", { n: n(need) })}
          </p>
          <p className="relative mt-2 text-sm leading-snug text-night-text">
            {enterprise
              ? t("That’s more than our standard plans. We’ll size one to fit.")
              : t("{plan} covers one website, with room for {n} words.", { plan: p.name, n: n(p.words) })}
          </p>
          <div className="relative mt-auto pt-8">
            {enterprise ? (
              <MLink
                href="/contact"
                className="flex min-h-13 w-full items-center justify-center rounded-full bg-white px-6 font-display text-base font-bold tracking-wide text-brand uppercase transition hover:bg-gold active:scale-[0.98]"
              >
                {t("Talk to sales")}
              </MLink>
            ) : (
              <button
                type="button"
                onClick={seePlan}
                className="flex min-h-13 w-full items-center justify-center rounded-full bg-white px-6 font-display text-base font-bold tracking-wide text-brand uppercase transition hover:bg-gold active:scale-[0.98]"
              >
                {t("See this plan")}
              </button>
            )}
            <p className="mt-3 text-center text-[13px] text-night-text">
              {plan === "free"
                ? t("No credit card needed")
                : enterprise
                  ? t("Annual contract, set up with our team")
                  : t("Cancel any time")}
            </p>
          </div>
        </div>
      </div>
      <div id="plans" className="scroll-mt-6">
        <PlanCards highlight={plan} />
      </div>
    </>
  );
}
