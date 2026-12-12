"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { money, PLANS, plural, type PlanId } from "@/lib/plans";

type Card = { id: Exclude<PlanId, "enterprise">; blurb: string; features: string[] };

const CARDS: Card[] = [
  { id: "free", blurb: "For testing Verbvo on a small site.", features: ["Translated URLs", "Visual editor", "AI translation"] },
  { id: "starter", blurb: "For personal or early-stage sites.", features: ["Everything in Free", "Translation memory", "Custom switcher"] },
  { id: "business", blurb: "For small businesses going multilingual.", features: ["Everything in Starter", "3 projects", "Import / export"] },
  { id: "pro", blurb: "For growing companies in several markets.", features: ["Everything in Business", "Review workflow & roles", "Priority support"] },
];

export function PlanCards() {
  const [yearly, setYearly] = useState(false);

  return (
    <>
      <div className="mb-10 flex justify-center">
        <div className="inline-flex gap-1 rounded-[10px] bg-[#efefea] p-1">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={yearly === value}
              onClick={() => setYearly(value)}
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
            >
              {value ? "Yearly · 15% off" : "Monthly"}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {CARDS.map(({ id, blurb, features }) => {
          const plan = PLANS[id];
          const dark = id === "pro";
          const free = id === "free";
          const line = dark ? "border-night-line" : "border-line";
          const muted = dark ? "text-[#b8bec8]" : "text-muted";
          const tick = <Check size={15} aria-hidden="true" className={`mt-0.5 shrink-0 ${dark ? "text-gold" : "text-ink"}`} />;
          return (
            <div key={id} className={`flex flex-col rounded-2xl border p-5 text-left ${dark ? "border-ink bg-ink text-white" : "border-[#e2e2db] bg-white"}`}>
              <div className="flex min-h-6 flex-wrap items-center justify-between gap-1">
                <h3 className="text-[19px]">{plan.name}</h3>
                {dark && <span className="rounded-full bg-gold px-2 py-1 text-[11px] font-bold text-ink">Best value</span>}
              </div>
              <p className={`mt-2 mb-4 min-h-14 text-[13px] leading-snug ${muted}`}>{blurb}</p>
              <p className="font-display text-[32px] font-bold">{money(yearly ? plan.yearly : plan.monthly)}</p>
              <p className={`mb-4 text-xs ${muted}`}>{free ? "forever" : yearly ? "per year · 15% off" : "per month"}</p>
              <ul className={`flex flex-col gap-2.5 border-y py-3.5 text-[13px] ${line}`}>
                {[`${plan.words.toLocaleString("en-US")} words a month`, plural(plan.languages, "translated language"), plural(plan.members, "team member")].map((item) => (
                  <li key={item} className="flex gap-2">
                    {tick}
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className={`mt-4 rounded-[10px] py-3 text-center text-sm font-semibold ${dark ? "bg-gold text-ink" : "bg-surface hover:bg-line"}`}>
                {free ? "Start free" : "Get started"}
              </Link>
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
        <div className="flex flex-col rounded-2xl border border-[#e2e2db] bg-white p-5 text-left">
          <h3 className="min-h-6 text-[19px]">Enterprise</h3>
          <p className="mt-2 mb-4 min-h-14 text-[13px] leading-snug text-muted">For large sites, agencies and custom needs.</p>
          <p className="font-display text-[32px] font-bold">Custom</p>
          <p className="mb-4 text-xs text-muted">annual contract</p>
          <ul className="flex flex-col gap-2.5 border-y border-line py-3.5 text-[13px]">
            {["Custom words a month", "Unlimited translated languages", "Unlimited team members"].map((item) => (
              <li key={item} className="flex gap-2">
                <Check size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-ink" />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/contact" className="mt-4 rounded-[10px] bg-surface py-3 text-center text-sm font-semibold hover:bg-line">
            Talk to sales
          </Link>
          <ul className="mt-4 flex flex-col gap-2 text-[12.5px] leading-snug">
            {["Everything in Pro", "SSO & audit log", "Dedicated manager"].map((feature) => (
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
