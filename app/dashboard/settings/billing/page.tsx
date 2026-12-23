"use client";

import { RenewalBanner } from "@/components/app/RenewalBanner";
import { Paged } from "@/components/app/Pagination";
import { localeOf } from "@/lib/i18n";
import { Globe, Receipt } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CancelPlan, PlanPicker } from "@/components/app/BillingActions";
import { Select } from "@/components/Select";
import { Loadable } from "@/components/app/Loadable";
import { EmptyState, Meter } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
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

function BillingScreen() {
  const t = useT();
  const locale = localeOf(t.lang);
  const day = (d: string) => new Date(d).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const query = useSearchParams();
  const billing = useApi<Billing>("billing", { revalidateOnFocus: true });
  const paid = !!query.get("paid");
  const failed = !!query.get("failed");
  const [chosen, setChosen] = useState(query.get("project") ?? "");
  useEffect(() => {
    if (paid) toast.success(t("Payment received"), t("Thanks, your plan is active."));
    if (failed) toast.warning(t("We couldn’t confirm that payment"), t("If you were charged it will show up here shortly. Otherwise, try again."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paid, failed]);

  return (
    <Loadable swr={billing}>
      {({ projects, invoices, paymentsReady }) => {
        if (!projects.length) {
          return (
            <section className={card}>
              <EmptyState
                icon={Globe}
                title={t("No websites yet")}
                text={t("Each website has its own plan. Add your first one to get started.")}
                action={
                  <Link href="/welcome?new=1" className={primaryButton}>
                    {t("Add a website")}
                  </Link>
                }
              />
            </section>
          );
        }
        const site = projects.find((p) => p.id === chosen) ?? projects[0];
        const { plan, used, subscription } = site;
        const none = plan.id === "none";

        return (
          <div className="flex flex-col gap-5">
            {subscription?.renewalFailedAt && !subscription.cancelled && <RenewalBanner projectId={site.id} siteName={site.name} until={day(subscription.periodEnd)} plan={plan.id} interval={subscription.interval} />}
            <section className={`${card} p-5`}>
              <p className="mb-3 text-sm text-body">
                {t("Every website has its own plan, with its own words. Choose a website to see or change its plan.")}
              </p>
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-64 flex-1 text-sm font-semibold">
                  {t("Website")}
                  <Select
                    aria-label={t("Website")}
                    value={site.id}
                    onChange={setChosen}
                    options={projects.map((p) => ({ value: p.id, label: p.name, hint: p.plan.id === "none" ? t("No plan yet") : t("{plan} · {used} of {words} words", { plan: p.plan.name, used: t.n(p.used), words: t.n(p.plan.words) }) }))}
                  />
                </div>
                <Link href="/welcome?new=1" className={secondaryButton}>
                  {t("Add a website")}
                </Link>
              </div>
            </section>

            <div className="grid gap-5 lg:grid-cols-2">
              <section className="flex flex-col rounded-2xl bg-ink p-6 text-white">
                <p className="flex items-center justify-between text-[13px] font-semibold uppercase tracking-wider text-gold">
                  {site.name}
                  {subscription && (
                    <span className="rounded-md bg-success px-2 py-1 text-xs normal-case tracking-normal text-white">
                      {subscription.cancelled ? t("Ends soon") : t("Active")}
                    </span>
                  )}
                </p>
                <p className="mt-3 mb-1 font-display text-[34px] font-bold">{plan.name}</p>
                <p className="text-night-text">
                  {none ? t("Choose a plan to start translating new text. Anything already live keeps working.") : t("Room for {words} translated words · every language", { words: t.n(plan.words) })}
                </p>
                {subscription && (
                  <p className="mt-1 text-sm text-night-text">
                    {subscription.cancelled ? t("Won’t renew. Ends {date}.", { date: day(subscription.periodEnd) }) : t("Renews {date}", { date: day(subscription.periodEnd) })} · {t("billed {interval}", { interval: t(subscription.interval === "yearly" ? "yearly" : "monthly") })}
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
                  <h2 className="text-lg">{t("Words in use")}</h2>
                  <span className="text-[13px] text-muted">{t("Doesn’t reset")}</span>
                </div>
                <p className="mt-4 mb-2 flex justify-between text-sm">
                  {t("Words")}
                  <b>
                    {t.n(used)} / {t.n(plan.words)}
                  </b>
                </p>
                <p className="mb-3 text-[13px] leading-normal text-muted">
                  {t("Translated text on this website, counted once for each language. Text nobody has asked for in 90 days stops counting. On paid plans, removing a language or a deleted page frees its words after 30 days.")}
                </p>
                <Meter label={t("Words in use")} value={used} max={plan.words || 1} />
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  {[
                    [t("Languages in use"), String(site.languages)],
                    [t("Plan"), plan.name],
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
                <h2 className="p-5 text-lg">{t("All websites")}</h2>
                <Paged items={projects}>{(pageRows) => (
<div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-start text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3">
                    <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col">{t("Website")}</th>
                        <th scope="col">{t("Plan")}</th>
                        <th scope="col">{t("Words in use")}</th>
                        <th scope="col">{t("Renews")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageRows.map((p) => (
                        <tr key={p.id} className="border-t border-line">
                          <td>
                            <button type="button" onClick={() => setChosen(p.id)} className="font-semibold hover:underline">
                              {p.name}
                            </button>
                          </td>
                          <td>{p.plan.id === "none" ? <span className="text-gold-deep">{t("Needs a plan")}</span> : p.plan.name}</td>
                          <td>
                            {t.n(p.used)} / {t.n(p.plan.words)}
                          </td>
                          <td className="text-muted">{p.subscription ? (p.subscription.cancelled ? t("Ends {date}", { date: day(p.subscription.periodEnd) }) : day(p.subscription.periodEnd)) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
)}</Paged>
              </section>
            )}

            <section className={`${card} overflow-hidden`}>
              <h2 className="p-5 text-lg">{t("Invoices")}</h2>
              {!invoices.length ? (
                <EmptyState icon={Receipt} title={t("No invoices yet")} text={t("Your receipts will show up here after your first payment.")} />
              ) : (
                <Paged items={invoices}>{(pageRows) => (
<div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-start text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3">
                    <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col">{t("Date")}</th>
                        <th scope="col">{t("Receipt")}</th>
                        <th scope="col">{t("Description")}</th>
                        <th scope="col">{t("Amount")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageRows.map((p) => (
                        <tr key={p.id} className="border-t border-line">
                          <td>{new Date(p.paidAt).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}</td>
                          <td className="font-mono text-[13px]">{p.number}</td>
                          <td className="capitalize">
                            {p.site ? `${p.site} · ` : ""}
                            {p.plan} · {t(p.interval === "yearly" ? "yearly" : "monthly")}
                          </td>
                          <td>
                            {formatAmount(p.amount, p.currency)}
                            {p.fee > 0 && <span className="block text-xs text-muted">{t("includes {fee} processing fee", { fee: formatAmount(p.fee, p.currency) })}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
)}</Paged>
              )}
            </section>
          </div>
        );
      }}
    </Loadable>
  );
}
