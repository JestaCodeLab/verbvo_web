"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { mutate } from "swr";
import { useT } from "@/components/marketing/LangProvider";
import { card, primaryButton } from "@/components/styles";
import { api } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";
import { formatAmount } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Prices } from "@/lib/types";
import { money, PLANS, PRICED_PLANS, type PlanId } from "@/lib/plans";

const DETAILS: Record<string, { blurb: string; features: string[] }> = {
  starter: { blurb: "For personal or early-stage sites.", features: ["Translation memory", "Custom switcher"] },
  business: { blurb: "For small businesses going multilingual.", features: ["Everything in Starter", "Import / export", "5 team members"] },
  pro: { blurb: "For growing companies in several markets.", features: ["Everything in Business", "Review workflow & roles", "Priority support"] },
};

type Props = { projectId: string; siteName: string; current: PlanId | "none"; ready: boolean; renewing: boolean };

/** Choosing and paying for a plan. The payment itself happens on Paystack's page. */
export function PlanPicker({ projectId, siteName, current, ready, renewing }: Props) {
  const t = useT();
  const [yearly, setYearly] = useState(false);
  const [choice, setChoice] = useState<PlanId>(
    current === "free" || current === "none" ? "starter" : current,
  );
  const [pending, setPending] = useState(false);
  const chosen = PLANS[choice];
  const prices = useApi<Prices>("billing/prices");
  const quote = prices.data?.plans[choice]?.[yearly ? "yearly" : "monthly"];

  async function pay() {
    setPending(true);
    const { error: problem, data } = await api<{ url: string }>(
      "billing/checkout",
      {
        projectId,
        plan: choice,
        interval: yearly ? "yearly" : "monthly",
        returnTo: "billing",
      },
    );
    if (problem || !data?.url) {
      toast.error(t("Couldn’t start the payment"), t(problem));
      return setPending(false);
    }
    window.location.assign(data.url);
  }

  return (
    <section className={`${card} p-6`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg">
          {current === "free" || current === "none" ? t("Choose a plan for {name}", { name: siteName }) : t("Change the plan for {name}", { name: siteName })}
        </h2>
        <div className="inline-flex gap-1 rounded-[10px] bg-surface p-1">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={yearly === value}
              onClick={() => setYearly(value)}
              className="rounded-lg px-3.5 py-2 text-[13px] font-semibold text-muted aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-sm"
            >
              {value ? t("Yearly · 15% off") : t("Monthly")}
            </button>
          ))}
        </div>
      </div>
      <ul className="grid gap-4 lg:grid-cols-3">
        {PRICED_PLANS.filter((id) => id !== "free").map((id) => {
          const plan = PLANS[id];
          const on = choice === id;
          const info = DETAILS[id];
          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setChoice(id)}
                className={`relative flex h-full w-full flex-col rounded-2xl border-2 p-5 text-start transition-[border-color,background-color,box-shadow] ${on ? "border-ink bg-gold-wash shadow-[0_10px_30px_-18px_rgba(14,17,22,0.5)]" : "border-line bg-card hover:border-line-strong"}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-bold">{plan.name}</span>
                  <span className="flex items-center gap-2">
                    {id === "pro" && <span className="rounded-full bg-gold px-2 py-1 text-[11px] font-bold text-brand">{t("Best value")}</span>}
                    {id === current && <span className="rounded-full bg-surface px-2 py-1 text-[11px] font-semibold text-gold-deep">{t("Current")}</span>}
                    <span aria-hidden="true" className={`flex size-6 items-center justify-center rounded-full border-2 ${on ? "border-ink bg-ink text-white" : "border-line-strong"}`}>
                      {on && <Check size={14} />}
                    </span>
                  </span>
                </span>
                <span className="mt-1.5 block min-h-10 text-[13px] leading-snug text-muted">{t(info.blurb)}</span>
                <span className="mt-4 block font-display text-4xl font-bold">{money(yearly ? plan.yearly : plan.monthly)}</span>
                <span className="mb-4 block text-xs text-muted">{yearly ? t("per year · 15% off") : t("per month")}</span>
                <span className="flex flex-col gap-2.5 border-t border-line pt-4 text-[13.5px]">
                  {[t("{n} words in total", { n: t.n(plan.words) }), t("All languages"), t("One website"), ...info.features.map((f) => t(f))].map((item) => (
                    <span key={item} className="flex gap-2.5">
                      <Check size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />
                      {item}
                    </span>
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {quote?.charge !== undefined && prices.data?.chargeCurrency && (
        <p className="mt-4 rounded-[10px] bg-paper px-4 py-3 text-sm text-body">
          {t("Prices are in US dollars. Paystack will charge you {amount} today, converted at {rate} {currency} to the dollar.", { amount: formatAmount(quote.charge, prices.data.chargeCurrency), rate: prices.data.rate ?? "", currency: prices.data.chargeCurrency })}
        </p>
      )}
      {quote && quote.fee > 0 && prices.data && (
        <p className="mt-4 rounded-[10px] bg-paper px-4 py-3 text-sm text-body">
          {t("{price} plan price + {fee} card processing fee ({percent}%) =", { price: formatAmount(quote.price, prices.data.currency), fee: formatAmount(quote.fee, prices.data.currency), percent: prices.data.feePercent })}{" "}
          <b className="text-ink">{t("{total} today", { total: formatAmount(quote.total, prices.data.currency) })}</b>
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-lg text-[13px] leading-normal text-muted">
          {t("Paid by card through Paystack, and renewed automatically until you cancel. Switching plans starts a new billing period today.")}
        </p>
        <button
          type="button"
          disabled={!ready || pending || (choice === current && renewing)}
          onClick={pay}
          className={primaryButton}
        >
          {!ready
            ? t("Payments aren’t set up yet")
            : choice === current && renewing
              ? t("This is your current plan")
              : pending
                ? t("Opening Paystack…")
                : choice === current
                  ? t("Renew {plan}", { plan: chosen.name })
                  : t("Pay for {plan} with Paystack", { plan: chosen.name })}
        </button>
      </div>
    </section>
  );
}

export function CancelPlan({ projectId }: { projectId: string }) {
  const t = useT();
  const [pending, setPending] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={async () => {
          if (
            !(await confirmAction({
              title: t("Cancel your plan?"),
              text: t("You keep it until the end of the period you’ve paid for. It won’t renew."),
              confirmLabel: t("Cancel plan"),
              cancelLabel: t("Keep my plan"),
              danger: true,
            }))
          )
            return;
          setPending(true);
          const { error: problem } = await api("billing/cancel", { projectId });
          setPending(false);
          if (problem)
            return void toast.error(t("Couldn’t cancel your plan"), t(problem));
          toast.info(t("Plan cancelled"), t("It stays active until the end of your paid period."));
          mutate("billing");
          mutate("me");
        }}
        className="rounded-[10px] border border-night-line px-4 py-2.5 text-sm font-semibold text-night-text hover:text-white disabled:opacity-60"
      >
        {pending ? t("Cancelling…") : t("Cancel plan")}
      </button>
    </>
  );
}
