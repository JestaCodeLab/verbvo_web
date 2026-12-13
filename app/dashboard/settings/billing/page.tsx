"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CancelPlan, PlanPicker } from "@/components/app/BillingActions";
import { Select } from "@/components/Select";
import { Loadable } from "@/components/app/Loadable";
import { Meter } from "@/components/app/ui";
import { Loading } from "@/components/Loading";
import Link from "next/link";
import { card, primaryButton, secondaryButton } from "@/components/styles";
import { toast } from "@/lib/toast";
import { formatAmount } from "@/lib/format";
import { useApi } from "@/lib/hooks";
import type { Billing } from "@/lib/types";

export default function BillingPage() {
  return (
    <Suspense fallback={<Loading />}>
      <BillingScreen />
    </Suspense>
  );
}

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
  const [chosen, setChosen] = useState(query.get("project") ?? "");
  useEffect(() => {
    if (paid) toast.success("Payment received", "Thanks, your plan is active.");
    if (failed) toast.warning("We couldn’t confirm that payment", "If you were charged it will show up here shortly. Otherwise, try again.");
  }, [paid, failed]);

  return (
    <Loadable swr={billing}>
      {({ projects, invoices, paymentsReady }) => {
        if (!projects.length) {
          return (
            <section className={`${card} p-8 text-center`}>
              <h2 className="text-lg">No websites yet</h2>
              <p className="mt-2 text-sm text-body">Each website has its own plan. Add your first one to get started.</p>
              <Link href="/welcome?new=1" className={`${primaryButton} mt-5`}>
                Add a website
              </Link>
            </section>
          );
        }
        const site = projects.find((p) => p.id === chosen) ?? projects[0];
        const { plan, used, subscription } = site;
        const none = plan.id === "none";

        return (
          <div className="flex flex-col gap-5">
            <section className={`${card} p-5`}>
              <p className="mb-3 text-sm text-body">
                Every website has its own plan, with its own words. Choose a website to see or change its plan.
              </p>
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-64 flex-1 text-sm font-semibold">
                  Website
                  <Select
                    aria-label="Website"
                    value={site.id}
                    onChange={setChosen}
                    options={projects.map((p) => ({ value: p.id, label: p.name, hint: p.plan.id === "none" ? "No plan yet" : `${p.plan.name} · ${p.used.toLocaleString("en-US")} of ${p.plan.words.toLocaleString("en-US")} words` }))}
                  />
                </div>
                <Link href="/welcome?new=1" className={secondaryButton}>
                  Add a website
                </Link>
              </div>
            </section>

            <div className="grid gap-5 lg:grid-cols-2">
              <section className="flex flex-col rounded-2xl bg-ink p-6 text-white">
                <p className="flex items-center justify-between text-[13px] font-semibold uppercase tracking-wider text-gold">
                  {site.name}
                  {subscription && (
                    <span className="rounded-md bg-success px-2 py-1 text-xs normal-case tracking-normal text-white">
                      {subscription.cancelled ? "Ends soon" : "Active"}
                    </span>
                  )}
                </p>
                <p className="mt-3 mb-1 font-display text-[34px] font-bold">{plan.name}</p>
                <p className="text-night-text">
                  {none ? "Choose a plan to start translating new text. Anything already live keeps working." : `Room for ${plan.words.toLocaleString("en-US")} translated words · every language`}
                </p>
                {subscription && (
                  <p className="mt-1 text-sm text-night-text">
                    {subscription.cancelled ? `Won’t renew. Ends ${day(subscription.periodEnd)}.` : `Renews ${day(subscription.periodEnd)}`} · billed {subscription.interval}
                  </p>
                )}
                {subscription && !subscription.cancelled && (
                  <div className="mt-auto pt-6">
                    <CancelPlan projectId={site.id} />
                  </div>
                )}
              </section>
              <section className={`${card} p-6`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-lg">Words in use</h2>
                  <span className="text-[13px] text-muted">Doesn’t reset</span>
                </div>
                <p className="mt-4 mb-2 flex justify-between text-sm">
                  Words
                  <b>
                    {used.toLocaleString("en-US")} / {plan.words.toLocaleString("en-US")}
                  </b>
                </p>
                <p className="mb-3 text-[13px] leading-normal text-muted">
                  Translated text on this website, counted once for each language. Text nobody has asked for in 90 days, and languages you remove, stop counting.
                </p>
                <Meter label="Words in use" value={used} max={plan.words || 1} />
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  {[
                    ["Languages in use", String(site.languages)],
                    ["Plan", plan.name],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-[10px] bg-paper p-3">
                      <dt className="text-xs text-muted">{label}</dt>
                      <dd className="font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            <PlanPicker projectId={site.id} siteName={site.name} current={plan.id} ready={paymentsReady} renewing={!!subscription && !subscription.cancelled} />

            {projects.length > 1 && (
              <section className={`${card} overflow-hidden`}>
                <h2 className="p-5 text-lg">All websites</h2>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3">
                    <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col">Website</th>
                        <th scope="col">Plan</th>
                        <th scope="col">Words in use</th>
                        <th scope="col">Renews</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map((p) => (
                        <tr key={p.id} className="border-t border-line">
                          <td>
                            <button type="button" onClick={() => setChosen(p.id)} className="font-semibold hover:underline">
                              {p.name}
                            </button>
                          </td>
                          <td>{p.plan.id === "none" ? <span className="text-gold-deep">Needs a plan</span> : p.plan.name}</td>
                          <td>
                            {p.used.toLocaleString("en-US")} / {p.plan.words.toLocaleString("en-US")}
                          </td>
                          <td className="text-muted">{p.subscription ? (p.subscription.cancelled ? `Ends ${day(p.subscription.periodEnd)}` : day(p.subscription.periodEnd)) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <section className={`${card} overflow-hidden`}>
              <h2 className="p-5 text-lg">Invoices</h2>
              {!invoices.length ? (
                <p className="px-5 pb-5 text-sm text-muted">Payments will show up here.</p>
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
                          <td>{new Date(p.paidAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                          <td className="font-mono text-[13px]">{p.number}</td>
                          <td className="capitalize">
                            {p.site ? `${p.site} · ` : ""}
                            {p.plan} · {p.interval}
                          </td>
                          <td>
                            {formatAmount(p.amount, p.currency)}
                            {p.fee > 0 && <span className="block text-xs text-muted">includes {formatAmount(p.fee, p.currency)} processing fee</span>}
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
