"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { CancelPlan, PlanPicker } from "@/components/app/BillingActions";
import { Loadable } from "@/components/app/Loadable";
import { Meter } from "@/components/app/ui";
import { Loading } from "@/components/Loading";
import { card } from "@/components/styles";
import { toast } from "@/lib/toast";
import { formatAmount } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import { plural } from "@/lib/plans";
import type { Billing } from "@/lib/types";

export default function BillingPage() {
  return (
    <Suspense fallback={<Loading />}>
      <BillingScreen />
    </Suspense>
  );
}

const limit = (n: number | null) =>
  n === null ? "unlimited" : n.toLocaleString("en-US");
const day = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function BillingScreen() {
  const query = useSearchParams();
  const billing = useApi<Billing>("billing", { revalidateOnFocus: true });
  const paid = !!query.get("paid");
  const failed = !!query.get("failed");
  useEffect(() => {
    if (paid) toast.success("Payment received", "Thanks, your plan is active.");
    if (failed) toast.warning("We couldn’t confirm that payment", "If you were charged it will show up here shortly. Otherwise, try again.");
  }, [paid, failed]);

  return (
    <Loadable swr={billing}>
      {({
        plan,
        used,
        projectCount,
        mostLanguages,
        subscription,
        invoices,
        paymentsReady,
      }) => {
        const now = new Date();
        const resets = new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
        ).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          timeZone: "UTC",
        });

        return (
          <div className="flex flex-col gap-5">
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="flex flex-col rounded-2xl bg-ink p-6 text-white">
                <p className="flex items-center justify-between text-[13px] font-semibold uppercase tracking-wider text-gold">
                  Current plan
                  {subscription && (
                    <span className="rounded-md bg-success px-2 py-1 text-xs normal-case tracking-normal text-white">
                      {subscription.cancelled ? "Ends soon" : "Active"}
                    </span>
                  )}
                </p>
                <p className="mt-3 mb-1 font-display text-[34px] font-bold">
                  {plan.name}
                </p>
                <p className="text-night-text">
                  {plan.words.toLocaleString("en-US")} words a month ·{" "}
                  {plan.languages === null
                    ? "unlimited languages"
                    : plural(plan.languages, "language")}
                </p>
                {subscription && (
                  <p className="mt-1 text-sm text-night-text">
                    {subscription.cancelled
                      ? `Won’t renew. Ends ${day(subscription.periodEnd)}.`
                      : `Renews ${day(subscription.periodEnd)}`}{" "}
                    · billed {subscription.interval}
                  </p>
                )}
                {subscription && !subscription.cancelled && (
                  <div className="mt-auto pt-6">
                    <CancelPlan />
                  </div>
                )}
              </section>
              <section className={`${card} p-6`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-lg">Usage this month</h2>
                  <span className="text-[13px] text-muted">
                    Resets {resets}
                  </span>
                </div>
                <p className="mt-4 mb-2 flex justify-between text-sm">
                  Words
                  <b>
                    {used.toLocaleString("en-US")} /{" "}
                    {plan.words.toLocaleString("en-US")}
                  </b>
                </p>
                <Meter
                  label="Words used this month"
                  value={used}
                  max={plan.words}
                />
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  {[
                    [
                      "Languages per project",
                      `${mostLanguages} / ${limit(plan.languages)}`,
                    ],
                    ["Projects", `${projectCount} / ${limit(plan.projects)}`],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-[10px] bg-paper p-3">
                      <dt className="text-xs text-muted">{label}</dt>
                      <dd className="font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            <PlanPicker
              current={plan.id}
              ready={paymentsReady}
              renewing={!!subscription && !subscription.cancelled}
            />

            <section className={`${card} overflow-hidden`}>
              <h2 className="p-5 text-lg">Invoices</h2>
              {!invoices.length ? (
                <p className="px-5 pb-5 text-sm text-muted">
                  Payments will show up here.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3">
                    <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Receipt</th>
                        <th scope="col">Description</th>
                        <th scope="col">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((p) => (
                        <tr key={p.id} className="border-t border-line">
                          <td>
                            {new Date(p.paidAt).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="font-mono text-[13px]">{p.number}</td>
                          <td className="capitalize">
                            {p.plan} · {p.interval}
                          </td>
                          <td>
                            {formatAmount(p.amount, p.currency)}
                            {p.fee > 0 && (
                              <span className="block text-xs text-muted">
                                includes {formatAmount(p.fee, p.currency)}{" "}
                                processing fee
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        );
      }}
    </Loadable>
  );
}
