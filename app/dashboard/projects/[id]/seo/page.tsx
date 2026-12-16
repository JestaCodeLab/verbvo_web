"use client";

import { Paged } from "@/components/app/Pagination";
import { localeOf } from "@/lib/i18n";
import { Download, FileText, Search } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { mutate } from "swr";
import { Loadable } from "@/components/app/Loadable";
import { useLanguageName } from "@/components/app/useLanguageName";
import { EmptyState, PageHeader } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import { card, primaryButton, secondaryButton, textLink } from "@/components/styles";
import { Switch } from "@/components/Switch";
import { API_URL, request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import { toast } from "@/lib/toast";
import type { SeoOverview, SeoRuleId, SeoStatus } from "@/lib/types";

const rules = (t: T): [SeoRuleId, string][] => [
  ["titles", t("Write localized titles & descriptions")],
  ["slugs", t("Translate URL slugs")],
  ["hreflang", t("Add hreflang links")],
  ["canonical", t("Check canonical URLs")],
  ["sitemaps", t("Update the sitemap")],
  ["checks", t("Run translation checks")],
];
const modes = (t: T) =>
  [
    ["review", t("Send me the report"), t("You approve, then every language goes live together.")],
    ["auto", t("Publish automatically"), t("Pages go live as soon as every check passes.")],
  ] as const;
const status = (t: T): Record<SeoStatus, { label: string; chip: string }> => ({
  ok: { label: t("Ready"), chip: "bg-success-tint text-success" },
  warn: { label: t("Needs a look"), chip: "bg-gold-tint text-gold-deep" },
  bad: { label: t("Blocked"), chip: "bg-danger/10 text-danger" },
  live: { label: t("Published"), chip: "bg-surface text-strong" },
});
const LANG_CHIP = { ok: "bg-success-tint text-success", warn: "bg-gold-tint text-gold-deep", bad: "bg-danger/10 text-danger" };
const FILTERS = ["all", "ok", "warn", "bad"] as const;

function ago(t: T, iso: string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return t("just now");
  if (minutes < 60) return t("{n} min ago", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("{n} h ago", { n: hours });
  return new Date(iso).toLocaleDateString(localeOf(t.lang), { day: "numeric", month: "short" });
}

export default function SeoPage() {
  const t = useT();
  const name = useLanguageName();
  const STATUS = status(t);
  const filterLabel = { all: t("All"), ok: t("Ready"), warn: t("Needs a look"), bad: t("Blocked") };
  const pipe = [t("Translated"), t("SEO titles written"), t("URLs & links checked"), t("Sitemap updated"), t("Ready report")];
  const { id } = useParams<{ id: string }>();
  const seo = useApi<SeoOverview>(`projects/${id}/seo`, { revalidateOnFocus: true });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  async function save(body: object) {
    const { error } = await request("PATCH", `projects/${id}/seo/settings`, body);
    if (error) return void toast.error(t("Couldn’t save that"), t(error));
    mutate(`projects/${id}/seo`);
  }

  async function download() {
    try {
      const response = await fetch(`${API_URL}/v1/projects/${id}/seo/sitemap.xml`, { credentials: "include" });
      if (!response.ok) throw new Error();
      const url = URL.createObjectURL(await response.blob());
      const link = Object.assign(document.createElement("a"), { href: url, download: "sitemap.xml" });
      link.click();
      URL.revokeObjectURL(url);
      toast.success(t("Sitemap downloaded"), t("It lists every page you’ve published, with all its languages."));
    } catch {
      toast.error(t("Couldn’t download the sitemap"));
    }
  }

  return (
    <Loadable swr={seo}>
      {({ role, settings, kpis, pages }) => {
        const canEdit = role === "owner" || role === "admin";
        const shown = pages.filter((p) => filter === "all" || (filter === "ok" ? p.status === "ok" || p.status === "live" : p.status === filter));
        const tiles = [
          { label: t("Ready to publish"), value: kpis.ready, sub: t("pages in all languages"), dot: "bg-success" },
          { label: t("Needs a look"), value: kpis.warn, sub: t("fixable in one click"), dot: "bg-gold" },
          { label: t("Blocked"), value: kpis.bad, sub: t("needs your decision"), dot: "bg-danger" },
          { label: t("hreflang links"), value: t.n(kpis.hreflangLinks), sub: kpis.hreflangValid ? t("all valid") : t("some versions are missing"), dot: "bg-ink" },
        ];
        const anyOn = Object.values(settings.rules).some(Boolean);

        return (
          <>
            <PageHeader
              title={t("SEO autopilot")}
              text={t("Every translated page is checked before it goes live. You don’t need to be an SEO expert.")}
            >
              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={download} className={secondaryButton}>
                  <Download size={16} aria-hidden="true" />
                  {t("Download sitemap")}
                </button>
                {pages[0] && (
                  <Link href={`/dashboard/projects/${id}/seo/${pages[0].id}`} className={primaryButton}>
                    {t("Open latest report")}
                  </Link>
                )}
              </div>
            </PageHeader>
            <p className="-mt-3 mb-5">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${anyOn ? "bg-success-tint text-success" : "bg-surface text-strong"}`}>
                <span className={`size-[7px] rounded-full ${anyOn ? "bg-success" : "bg-muted"}`} />
                {anyOn ? t("On") : t("Off")}
              </span>
            </p>

            <dl className="mb-5 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              {tiles.map((tile) => (
                <div key={tile.label} className={`${card} px-5 py-[18px]`}>
                  <dt className="flex items-center gap-2 text-[13px] font-semibold text-muted">
                    <span className={`size-[9px] rounded-full ${tile.dot}`} />
                    {tile.label}
                  </dt>
                  <dd className="mt-2 mb-0.5 font-display text-3xl font-bold tracking-tight">{tile.value}</dd>
                  <dd className="text-[13px] text-muted">{tile.sub}</dd>
                </div>
              ))}
            </dl>

            <section className="mb-5 rounded-[14px] bg-ink px-[22px] py-5 text-white">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-[17px]">{t("What happens when you publish a page")}</h2>
                <span className="text-[13px] text-[#a9afb9]">{t("Runs on every new or changed page, in every language")}</span>
              </div>
              <ol className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
                {pipe.map((step, i) => (
                  <li key={step} className="flex items-center gap-2.5">
                    <span className="flex size-[30px] flex-none items-center justify-center rounded-full bg-gold font-display text-xs font-bold text-ink">{i + 1}</span>
                    <span className="text-[13px] leading-snug text-[#e4e6ea]">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="flex flex-wrap items-start gap-5">
              <section className={`${card} min-w-0 flex-[3_1_560px] overflow-hidden`}>
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <h2 className="text-lg">{t("Publish queue")}</h2>
                  <div role="tablist" aria-label={t("Filter pages")} className="flex gap-1 rounded-lg bg-surface p-[3px]">
                    {FILTERS.map((key) => (
                      <button key={key} type="button" role="tab" aria-selected={filter === key} onClick={() => setFilter(key)} className="rounded-md px-2.5 py-1.5 text-[13px] font-semibold text-muted transition-colors aria-selected:bg-card aria-selected:text-ink aria-selected:shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                        {filterLabel[key]}
                      </button>
                    ))}
                  </div>
                </div>
                {pages.length === 0 ? (
                  <div className="border-t border-line">
                    <EmptyState
                      icon={FileText}
                      title={t("No pages yet")}
                      text={t("Pages show up here once your site reports them. From your server, call {call} or the REST API with your project’s key.", { call: "verbvo.registerPage()" })}
                      action={
                        <Link href="/dashboard/settings/developers" className={primaryButton}>
                          {t("Get your API key")}
                        </Link>
                      }
                    />
                  </div>
                ) : (
                  <Paged items={shown}>{(pageRows) => (
<div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-start text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
                      <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                        <tr>
                          <th scope="col">{t("Page")}</th>
                          <th scope="col">{t("Languages")}</th>
                          <th scope="col">{t("Status")}</th>
                          <th scope="col">
                            <span className="sr-only">{t("Action")}</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageRows.map((p) => (
                          <tr key={p.id} className="border-t border-line">
                            <td>
                              <div className="font-mono text-[13px] font-medium break-all">{p.path}</div>
                              <div className="mt-0.5 text-xs text-muted">
                                {p.status === "live" ? t("Published") : p.isNew ? t("New page") : t("Edited")} · {ago(t, p.at)}
                              </div>
                            </td>
                            <td>
                              <div className="flex gap-1.5">
                                {p.langs.map((l) => (
                                  <span key={l.lang} title={name(l.lang)} className={`rounded-md px-1.5 py-1 text-[11px] font-bold uppercase ${LANG_CHIP[l.status]}`}>
                                    {l.lang}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td>
                              <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${STATUS[p.status].chip}`}>{STATUS[p.status].label}</span>
                              <div className="mt-1 max-w-[260px] text-xs text-muted">{p.note}</div>
                            </td>
                            <td className="text-end">
                              <Link href={`/dashboard/projects/${id}/seo/${p.id}`} className={`${textLink} whitespace-nowrap`}>
                                {p.status === "bad" ? t("Review") : t("View report")}
                              </Link>
                            </td>
                          </tr>
                        ))}
                        {!shown.length && (
                          <tr className="border-t border-line">
                            <td colSpan={4}>
                              <EmptyState icon={Search} title={t("Nothing here")} text={t("No pages have this status.")} action={<button type="button" onClick={() => setFilter("all")} className={secondaryButton}>{t("Show all pages")}</button>} />
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
)}</Paged>
                )}
              </section>

              <section className={`${card} min-w-0 flex-[2_1_320px] p-5`}>
                <h2 className="mb-1 text-lg">{t("Autopilot rules")}</h2>
                <p className="mb-3.5 text-[13px] text-muted">{t("What autopilot does for you on each page.")}</p>
                <div>
                  {rules(t).map(([rule, label]) => (
                    <div key={rule} className="flex items-center justify-between gap-3 border-b border-hair py-2.5">
                      <span className="text-sm">{label}</span>
                      <Switch label={label} checked={settings.rules[rule]} disabled={!canEdit} onChange={(on) => save({ rules: { [rule]: on } })} />
                    </div>
                  ))}
                </div>
                <p className="mt-4 mb-2 text-sm font-semibold">{t("When all checks pass")}</p>
                <div role="radiogroup" aria-label={t("When all checks pass")} className="flex flex-col gap-2">
                  {modes(t).map(([mode, title, sub]) => (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={settings.mode === mode}
                      disabled={!canEdit}
                      onClick={() => save({ mode })}
                      className="rounded-xl border border-line-strong bg-card px-3.5 py-3 text-start transition-colors hover:border-ink disabled:opacity-60 aria-checked:border-2 aria-checked:border-ink aria-checked:px-[13px] aria-checked:py-[11px]"
                    >
                      <b className="block text-sm">{title}</b>
                      <span className="text-[12.5px] text-muted">{sub}</span>
                    </button>
                  ))}
                </div>
                {!canEdit && <p className="mt-3 text-[13px] text-muted">{t("Only owners and admins can change these.")}</p>}
              </section>
            </div>
          </>
        );
      }}
    </Loadable>
  );
}
