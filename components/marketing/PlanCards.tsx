"use client";

import { Check } from "lucide-react";
import { MLink } from "@/components/marketing/MLink";
import { useT } from "@/components/marketing/LangProvider";
import { useState } from "react";
import { money, PLANS, type PlanId } from "@/lib/plans";

type Card = { id: Exclude<PlanId, "enterprise">; blurb: string; features: string[] };

/** `highlight` marks the plan that suits the visitor best, as chosen in the plan finder above. */
export function PlanCards({ highlight }: { highlight?: PlanId } = {}) {
  const t = useT();
  const cards: Card[] = [
    { id: "free", blurb: t("For testing Verbvo on a small site."), features: [t("Translated URLs"), t("Visual editor"), t("AI translation")] },
    { id: "starter", blurb: t("For personal or early-stage sites."), features: [t("Everything in Free"), t("Translation memory"), t("Custom switcher")] },
    { id: "business", blurb: t("For small businesses going multilingual."), features: [t("Everything in Starter"), t("Import / export"), t("5 team members")] },
    { id: "pro", blurb: t("For growing companies in several markets."), features: [t("Everything in Business"), t("Review workflow & roles"), t("Priority support")] },
  ];
  const [yearly, setYearly] = useState(false);

  return (
    <>
      <div className="mb-10 flex justify-center">
        <div className="inline-flex gap-1 rounded-[10px] bg-surface p-1">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={yearly === value}
              onClick={() => setYearly(value)}
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-muted aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-sm"
            >
              {value ? t("Yearly · 15% off") : t("Monthly")}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map(({ id, blurb, features }) => {
          const plan = PLANS[id];
          const dark = id === "pro";
          const free = id === "free";
          const line = dark ? "border-night-line" : "border-line";
          const muted = dark ? "text-[#b8bec8]" : "text-muted";
          const tick = <Check size={15} aria-hidden="true" className={`mt-0.5 shrink-0 ${dark ? "text-gold" : "text-ink"}`} />;
          return (
            <div key={id} className={`relative flex flex-col rounded-2xl border p-5 text-start transition-shadow duration-300 ${dark ? "border-deep bg-deep text-white" : "border-edge bg-card"} ${highlight === id ? "shadow-[0_0_0_3px_var(--color-gold)]" : ""}`}>
              {highlight === id && <span className="absolute -top-3 start-5 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-brand">{t("Best fit for you")}</span>}
              <div className="flex min-h-6 flex-wrap items-center justify-between gap-1">
                <h3 className="text-[19px]">{plan.name}</h3>
                {dark && <span className="rounded-full bg-gold px-2 py-1 text-[11px] font-bold text-brand">{t("Best value")}</span>}
              </div>
              <p className={`mt-2 mb-4 min-h-14 text-[13px] leading-snug ${muted}`}>{blurb}</p>
              <p className="font-display text-[32px] font-bold">{money(yearly ? plan.yearly : plan.monthly)}</p>
              <p className={`mb-4 text-xs ${muted}`}>{free ? t("forever") : yearly ? t("per year · 15% off") : t("per month")}</p>
              <ul className={`flex flex-col gap-2.5 border-y py-3.5 text-[13px] ${line}`}>
                {[t("{n} words in total", { n: t.n(plan.words) }), t("All languages"), t("One website")].map((item) => (
                  <li key={item} className="flex gap-2">
                    {tick}
                    {item}
                  </li>
                ))}
              </ul>
              <MLink href="/signup" className={`mt-4 rounded-[10px] py-3 text-center text-sm font-semibold ${dark ? "bg-gold text-brand" : "bg-surface hover:bg-line"}`}>
                {free ? t("Start free") : t("Get started")}
              </MLink>
              <ul className="mt-4 flex flex-col gap-2 text-[12.5px] leading-snug">
                {features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    {tick}
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        <div className={`relative flex flex-col rounded-2xl border border-edge bg-card p-5 text-start transition-shadow duration-300 ${highlight === "enterprise" ? "shadow-[0_0_0_3px_var(--color-gold)]" : ""}`}>
          {highlight === "enterprise" && <span className="absolute -top-3 start-5 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-brand">{t("Best fit for you")}</span>}
          <h3 className="min-h-6 text-[19px]">Enterprise</h3>
          <p className="mt-2 mb-4 min-h-14 text-[13px] leading-snug text-muted">{t("For large sites, agencies and custom needs.")}</p>
          <p className="font-display text-[32px] font-bold">{t("Custom")}</p>
          <p className="mb-4 text-xs text-muted">{t("annual contract")}</p>
          <ul className="flex flex-col gap-2.5 border-y border-line py-3.5 text-[13px]">
            {[t("Custom word total"), t("All languages"), t("Unlimited team members")].map((item) => (
              <li key={item} className="flex gap-2">
                <Check size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-ink" />
                {item}
              </li>
            ))}
          </ul>
          <MLink href="/contact" className="mt-4 rounded-[10px] bg-surface py-3 text-center text-sm font-semibold hover:bg-line">
            {t("Talk to sales")}
          </MLink>
          <ul className="mt-4 flex flex-col gap-2 text-[12.5px] leading-snug">
            {[t("Everything in Pro"), t("SSO & audit log"), t("Dedicated manager")].map((feature) => (
              <li key={feature} className="flex gap-2">
                <Check size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-ink" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
