"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { mutate } from "swr";
import { card, primaryButton } from "@/components/styles";
import { api } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";
import { formatAmount } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Prices } from "@/lib/types";
import { money, PLANS, PRICED_PLANS, type PlanId } from "@/lib/plans";

type Props = { projectId: string; siteName: string; current: PlanId | "none"; ready: boolean; renewing: boolean };

/** Choosing and paying for a plan. The payment itself happens on Paystack's page. */
export function PlanPicker({ projectId, siteName, current, ready, renewing }: Props) {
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
      toast.error("Couldn’t start the payment", problem);
      return setPending(false);
    }
    window.location.assign(data.url);
  }

  return (
    <section className={`${card} p-6`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg">
          {current === "free" || current === "none" ? `Choose a plan for ${siteName}` : `Change the plan for ${siteName}`}
        </h2>
        <div className="inline-flex gap-1 rounded-[10px] bg-[#efefea] p-1">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={yearly === value}
              onClick={() => setYearly(value)}
              className="rounded-lg px-3.5 py-2 text-[13px] font-semibold text-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
            >
              {value ? "Yearly · 15% off" : "Monthly"}
            </button>
          ))}
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRICED_PLANS.filter((id) => id !== "free").map((id) => {
          const plan = PLANS[id];
          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={choice === id}
                onClick={() => setChoice(id)}
                className="h-full w-full rounded-xl border-2 border-line p-4 text-left aria-pressed:border-ink aria-pressed:bg-gold-wash"
              >
                <span className="flex items-center justify-between font-display font-bold">
                  {plan.name}
                  {id === current && (
                    <span className="flex items-center gap-1 font-sans text-xs font-semibold text-gold-deep">
                      <Check size={14} aria-hidden="true" /> Current
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-[13px] text-muted">
                  {plan.words.toLocaleString("en-US")} words · every language
                </span>
                <span className="mt-2.5 block text-[15px] font-bold">
                  {yearly
                    ? `${money(plan.yearly)}/yr`
                    : `${money(plan.monthly)}/mo`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {quote && quote.fee > 0 && prices.data && (
        <p className="mt-4 rounded-[10px] bg-paper px-4 py-3 text-sm text-body">
          {formatAmount(quote.price, prices.data.currency)} plan price +{" "}
          {formatAmount(quote.fee, prices.data.currency)} card processing fee (
          {prices.data.feePercent}%) ={" "}
          <b className="text-ink">
            {formatAmount(quote.total, prices.data.currency)} today
          </b>
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-lg text-[13px] leading-normal text-muted">
          Paid by card through Paystack, and renewed automatically until you
          cancel. Switching plans starts a new billing period today.
        </p>
        <button
          type="button"
          disabled={!ready || pending || (choice === current && renewing)}
          onClick={pay}
          className={primaryButton}
        >
          {!ready
            ? "Payments aren’t set up yet"
            : choice === current && renewing
              ? "This is your current plan"
              : pending
                ? "Opening Paystack…"
                : choice === current
                  ? `Renew ${chosen.name}`
                  : `Pay for ${chosen.name} with Paystack`}
        </button>
      </div>
    </section>
  );
}

export function CancelPlan({ projectId }: { projectId: string }) {
  const [pending, setPending] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={async () => {
          if (
            !(await confirmAction({
              title: "Cancel your plan?",
              text: "You keep it until the end of the period you’ve paid for. It won’t renew.",
              confirmLabel: "Cancel plan",
              cancelLabel: "Keep my plan",
              danger: true,
            }))
          )
            return;
          setPending(true);
          const { error: problem } = await api("billing/cancel", { projectId });
          setPending(false);
          if (problem)
            return void toast.error("Couldn’t cancel your plan", problem);
          toast.info(
            "Plan cancelled",
            "It stays active until the end of your paid period.",
          );
          mutate("billing");
          mutate("me");
        }}
        className="rounded-[10px] border border-[#3a3f47] px-4 py-2.5 text-sm font-semibold text-night-text hover:text-white disabled:opacity-60"
      >
        {pending ? "Cancelling…" : "Cancel plan"}
      </button>
    </>
  );
}
