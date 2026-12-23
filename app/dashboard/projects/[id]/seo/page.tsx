"use client";

import { Paged } from "@/components/app/Pagination";
import { localeOf } from "@/lib/i18n";
import { Check, Download, FileText, RefreshCw, Search } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { mutate } from "swr";
import { Loadable } from "@/components/app/Loadable";
import { useLanguageName } from "@/components/app/useLanguageName";
import { EmptyState, PageHeader } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import { card, field, primaryButton, secondaryButton, textLink } from "@/components/styles";
import { Switch } from "@/components/Switch";
import { API_URL, request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import { confirmAction, toast } from "@/lib/toast";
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
const FILTERS = ["all", "ok", "live", "warn", "bad"] as const;

function ago(t: T, iso: string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return t("just now");
  if (minutes < 60) return t("{n} min ago", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("{n} h ago", { n: hours });
  return new Date(iso).toLocaleDateString(localeOf(t.lang), { day: "numeric", month: "short" });
}

type Row = SeoOverview["pages"][number];

export default function SeoPage() {
  const { id } = useParams<{ id: string }>();
  // The open tab is in the address, which is only known in the browser.
  return (
    <Suspense>
      <Screen id={id} />
    </Suspense>
  );
}

function Screen({ id }: { id: string }) {
  const t = useT();
  const name = useLanguageName();
  const STATUS = status(t);
  const filterLabel = { all: t("All"), ok: t("Ready"), live: t("Published"), warn: t("Needs a look"), bad: t("Blocked") };
  const pipe = [t("Translated"), t("SEO titles written"), t("URLs & links checked"), t("Sitemap updated"), t("Ready report")];
  const router = useRouter();
  const tab = useSearchParams().get("tab") === "rules" ? "rules" : "queue";
  const seo = useApi<SeoOverview>(`projects/${id}/seo`, { revalidateOnFocus: true });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [run, setRun] = useState<{ label: string; done: number; total: number } | null>(null);
  const stopped = useRef(false);
  // Leaving the screen ends a run after the page it is on.
  useEffect(() => () => void (stopped.current = true), []);

  const go = (next: "queue" | "rules") => router.replace(`/dashboard/projects/${id}/seo${next === "rules" ? "?tab=rules" : ""}`, { scroll: false });

  /** Does one thing to each page in turn, so progress shows and it can be stopped. */
  async function each(label: string, rows: { id: string }[], action: "recheck" | "publish") {
    stopped.current = false;
    let unread = 0;
    let done = 0;
    let gone = 0;
    let problem = "";
    for (const row of rows) {
      if (stopped.current) break;
      setRun({ label, done, total: rows.length });
      const { error, data } = await request<{ live?: string | null; gone?: boolean }>("POST", `projects/${id}/seo/pages/${row.id}/${action}`, {});
      if (error) {
        problem = error;
        break;
      }
      done++;
      if (data?.gone) gone++;
      if (done % 5 === 0) mutate(`projects/${id}/seo`);
      // Several in a row that can't be read means the site is down: no point asking for the rest.
      unread = data?.live && /^(402|5\d\d|link|unreachable)$/.test(data.live) ? unread + 1 : 0;
      if (unread === 3) break;
    }
    await mutate(`projects/${id}/seo`);
    setRun(null);
    if (problem) toast.error(t("Stopped after {done} of {total} pages", { done, total: rows.length }), t(problem));
    else if (unread === 3) toast.error(t("Your live site can’t be read"), t("See the message above the list."));
    else toast.success(t("Done: {done} of {total} pages", { done, total: rows.length }), gone ? t("{n} no longer on your site. See the list above the queue.", { n: gone }) : undefined);
  }

  async function checkAll(rows: { id: string }[]) {
    const ok = await confirmAction({ title: t("Check {n} pages again?", { n: rows.length }), text: t("We read your live pages, write the missing languages and fix what can be fixed. Writing uses words from your plan. Published pages are only checked to be still there."), confirmLabel: t("Check them") });
    if (ok) await each(t("Checking"), rows, "recheck");
  }

  async function removeGone(rows: { id: string }[], deletes: boolean) {
    const ok = await confirmAction({ title: t("Remove {n} pages from Verbvo?", { n: rows.length }), text: deletes ? t("They leave your pages and sitemap. In 30 days their translations are permanently deleted, including any you edited, and their words are freed. Export a copy from Translations first if you want one. If a page comes back within 30 days, nothing is deleted.") : t("They leave your pages and sitemap. Their translations are kept, and their words count for up to 90 days after they were last shown."), confirmLabel: t("Remove"), danger: true });
    if (!ok) return;
    const { error } = await request("POST", `projects/${id}/seo/remove-gone`, { ids: rows.map((p) => p.id) });
    if (error) return void toast.error(t("Couldn’t save that"), t(error));
    mutate(`projects/${id}/seo`);
    mutate(`projects/${id}/pages`);
  }

  async function publishAll(rows: Row[]) {
    const ok = await confirmAction({ title: t("Publish {n} pages?", { n: rows.length }), text: t("Every language of these pages goes live."), confirmLabel: t("Publish") });
    if (ok) await each(t("Publishing"), rows, "publish");
  }

  async function save(body: object) {
    const { error } = await request("PATCH", `projects/${id}/seo/settings`, body);
    if (error) return void toast.error(t("Couldn’t save that"), t(error));
    mutate(`projects/${id}/seo`);
  }

  const [link, setLink] = useState("");
  const [savingLink, setSavingLink] = useState(false);

  async function saveLink(value: string) {
    setSavingLink(true);
    const { error, data } = await request<{ opened?: boolean; cookie?: boolean; status?: number }>("PATCH", `projects/${id}/access-link`, { link: value });
    setSavingLink(false);
    if (error) return void toast.error(t("Couldn’t save that"), t(error));
    setLink("");
    mutate(`projects/${id}/seo`);
    if (!value) toast.success(t("Link removed"));
    else if (!data?.opened) toast.error(t("Saved, but your site didn’t open"), data?.status ? t("It answered {code}.", { code: data.status }) : t("Check that the link is right."));
    else if (!data.cookie) toast.info(t("Saved, and your site opened"), t("The link set no cookie, so we can’t tell yet whether it gets past maintenance mode."));
    else toast.success(t("Link saved"), t("We can now read your site. Choose “Check all again”."));
  }

  async function turnOff() {
    const ok = await confirmAction({ title: t("Turn SEO autopilot off?"), text: t("We’ll keep translating your pages, but stop writing SEO titles and URLs, checking them and publishing from this screen."), confirmLabel: t("Turn off") });
    if (ok) await save({ enabled: false });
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
      {({ role, settings, kpis, pages, liveError, hasAccessLink, gone, deletesRemoved }) => {
        const canEdit = role === "owner" || role === "admin";
        // Publishing by itself, what matters is what has gone live; otherwise, what is waiting to be published.
        const auto = settings.mode === "auto";
        const good = auto ? ("live" as const) : ("ok" as const);
        // A filter left over from the other mode means the same thing: the good ones.
        const active = filter === "ok" || filter === "live" ? good : filter;
        const shown = pages.filter((p) => active === "all" || (active === "ok" ? p.status === "ok" || p.status === "live" : p.status === active));
        const everything = [...pages, ...gone];
        const ready = pages.filter((p) => !p.published && p.status === "ok");
        const tiles = [
          auto
            ? { label: t("Published"), value: kpis.published, sub: t("pages live in all languages"), dot: "bg-success", show: good }
            : { label: t("Ready to publish"), value: kpis.ready, sub: t("pages in all languages"), dot: "bg-success", show: good },
          { label: t("Needs a look"), value: kpis.warn, sub: t("“Check all again” fixes most"), dot: "bg-gold", show: "warn" as const },
          { label: t("Blocked"), value: kpis.bad, sub: t("needs a change on your site"), dot: "bg-danger", show: "bad" as const },
          { label: t("hreflang links"), value: t.n(kpis.hreflangLinks), sub: kpis.hreflangValid ? t("all valid") : t("some versions are missing"), dot: "bg-ink", show: null },
        ];

        return (
          <>
            <PageHeader
              title={t("SEO autopilot")}
              text={t("Every translated page is checked before it goes live. You don’t need to be an SEO expert.")}
            >
              {settings.enabled && (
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
              )}
            </PageHeader>

            {!settings.enabled ? (
              <section className={`${card} max-w-2xl p-6`}>
                <h2 className="mb-1 text-lg">{t("SEO autopilot is off")}</h2>
                <p className="mb-4 text-sm text-body">{t("Your pages are still translated. We don’t write SEO titles or URLs, check them or publish them, which suits a site that already looks after its own SEO.")}</p>
                {canEdit ? (
                  <button type="button" onClick={() => save({ enabled: true })} className={primaryButton}>
                    {t("Turn SEO autopilot on")}
                  </button>
                ) : (
                  <p className="text-[13px] text-muted">{t("Only owners and admins can change these.")}</p>
                )}
              </section>
            ) : (
              <>

            <dl className="mb-5 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              {tiles.map((tile) => (
                <div key={tile.label} className={`${card} relative px-5 py-[18px] ${tile.show ? "transition-colors hover:border-ink" : ""}`}>
                  <dt className="flex items-center gap-2 text-[13px] font-semibold text-muted">
                    <span className={`size-[9px] rounded-full ${tile.dot}`} />
                    {tile.label}
                  </dt>
                  <dd className="mt-2 mb-0.5 font-display text-3xl font-bold tracking-tight">{tile.value}</dd>
                  <dd className="text-[13px] text-muted">{tile.sub}</dd>
                  {tile.show && (
                    <dd>
                      <button type="button" aria-label={t("Show these pages: {kind}", { kind: tile.label })} className="absolute inset-0 rounded-[inherit]" onClick={() => (setFilter(tile.show), go("queue"))} />
                    </dd>
                  )}
                </div>
              ))}
            </dl>

            <div role="tablist" aria-label={t("SEO autopilot")} className="mb-[18px] flex gap-1 overflow-x-auto border-b border-edge">
              {([["queue", t("Publish queue")], ["rules", t("Autopilot rules")]] as const).map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => go(key)} className="-mb-px border-b-2 border-transparent whitespace-nowrap px-3.5 py-2.5 text-sm font-semibold text-muted transition-colors aria-selected:border-ink aria-selected:text-ink">
                  {label}
                </button>
              ))}
            </div>

            {tab === "queue" && liveError && (
              <div role="alert" className="mb-4 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm">
                <b className="block">
                  {/^\d+$/.test(liveError) ? t("We couldn’t read your live site: it answered {code}.", { code: liveError }) : t("We couldn’t read some pages on your live site.")}
                </b>
                <span className="text-strong">
                  {liveError === "link"
                    ? t("Your private access link no longer lets us in. Save the current one.")
                    : liveError === "503"
                      ? t("It looks like your site is in maintenance mode. Turn that off or give us a private access link, then choose “Check all again”.")
                      : t("Check that those pages open for visitors, then choose “Check all again”.")}
                </span>
                {canEdit && (liveError === "link" || liveError === "503") && (
                  <button type="button" onClick={() => go("rules")} className={`${textLink} mt-1.5 block`}>
                    {hasAccessLink ? t("Change the private access link") : t("Add a private access link")}
                  </button>
                )}
              </div>
            )}

            {tab === "queue" && gone.length > 0 && (
              <section className={`${card} mb-4 px-5 py-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[15px]">{t("Removed from your site ({n})", { n: gone.length })}</h2>
                    <p className="text-[13px] text-muted">{t("Your live site says these pages don’t exist. Remove them here once you’re sure.")}</p>
                  </div>
                  {canEdit && !run && (
                    <button type="button" onClick={() => removeGone(gone, deletesRemoved)} className={`${secondaryButton} !border-danger/30 !text-danger`}>
                      {t("Remove from Verbvo")}
                    </button>
                  )}
                </div>
                <ul className="mt-2 max-h-40 overflow-y-auto font-mono text-[13px] break-all">
                  {gone.map((p) => (
                    <li key={p.id} className="border-t border-hair py-1.5">
                      {p.path}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {tab === "queue" && (
              <section className={`${card} overflow-hidden`}>
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div role="group" aria-label={t("Filter pages")} className="flex gap-1 rounded-lg bg-surface p-[3px]">
                    {FILTERS.filter((key) => key !== (auto ? "ok" : "live")).map((key) => (
                      <button key={key} type="button" aria-pressed={active === key} onClick={() => setFilter(key)} className="rounded-md px-2.5 py-1.5 text-[13px] font-semibold text-muted transition-colors aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                        {filterLabel[key]}
                      </button>
                    ))}
                  </div>
                  {canEdit &&
                    (run ? (
                      <div className="flex items-center gap-3">
                        <span role="status" className="text-sm text-muted">{t("{label}: page {n} of {total}", { label: run.label, n: run.done + 1, total: run.total })}</span>
                        <button type="button" onClick={() => (stopped.current = true)} className={secondaryButton}>
                          {t("Stop")}
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2.5">
                        {ready.length > 0 && (
                          <button type="button" onClick={() => publishAll(ready)} className={secondaryButton}>
                            {t("Publish all ready ({n})", { n: ready.length })}
                          </button>
                        )}
                        {everything.length > 0 && (
                          <button type="button" onClick={() => checkAll(everything)} className={`${primaryButton} inline-flex items-center gap-2`}>
                            <RefreshCw size={15} aria-hidden="true" />
                            {t("Check all again ({n})", { n: everything.length })}
                          </button>
                        )}
                      </div>
                    ))}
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
            )}

            {tab === "rules" && (
              <>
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
              <section className={`${card} min-w-0 flex-[3_1_420px] p-5`}>
                <h2 className="mb-1 text-lg">{t("Autopilot rules")}</h2>
                <p className="mb-3.5 text-[13px] text-muted">{t("What autopilot does for you on each page.")}</p>
                <div className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                  <span>
                    <b className="block text-sm">{t("SEO autopilot")}</b>
                    <span className="text-[12.5px] text-muted">{t("Turn off if your site already has its own SEO and you only need translations.")}</span>
                  </span>
                  <Switch label={t("SEO autopilot")} checked={settings.enabled} disabled={!canEdit} onChange={() => void turnOff()} />
                </div>
                <div>
                  {rules(t).map(([rule, label]) => (
                    <div key={rule} className="flex items-center justify-between gap-3 border-b border-hair py-2.5">
                      <span className="text-sm">{label}</span>
                      <Switch label={label} checked={settings.rules[rule]} disabled={!canEdit} onChange={(on) => save({ rules: { [rule]: on } })} />
                    </div>
                  ))}
                </div>
                {!canEdit && <p className="mt-3 text-[13px] text-muted">{t("Only owners and admins can change these.")}</p>}
              </section>

              <div className="flex min-w-0 flex-[2_1_320px] flex-col gap-5">
              <section className={`${card} p-5`}>
                <h2 className="mb-3.5 text-lg">{t("When all checks pass")}</h2>
                <div role="radiogroup" aria-label={t("When all checks pass")} className="flex flex-col gap-2">
                  {modes(t).map(([mode, title, sub]) => (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={settings.mode === mode}
                      disabled={!canEdit}
                      onClick={() => save({ mode })}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-line-strong bg-card px-3.5 py-3 text-start transition-colors hover:border-ink disabled:opacity-60 aria-checked:border-2 aria-checked:border-ink aria-checked:px-[13px] aria-checked:py-[11px]"
                    >
                      <span>
                        <b className="block text-sm">{title}</b>
                        <span className="text-[12.5px] text-muted">{sub}</span>
                      </span>
                      <span aria-hidden="true" className="invisible flex size-6 flex-none items-center justify-center rounded-full bg-ink text-gold group-aria-checked:visible">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    </button>
                  ))}
                </div>
                </section>

                {canEdit && (
                  <section className={`${card} p-5`}>
                    <h2 className="mb-1 text-lg">{t("Private access link")}</h2>
                    <p className="mb-3.5 text-[13px] text-muted">{t("Is your site closed to visitors, for example in maintenance mode? Paste the link that lets you in, and we’ll use it to read your pages. We store it encrypted and never show it again.")}</p>
                    {hasAccessLink && <p className="mb-2 text-sm font-semibold text-success">{t("A link is saved.")}</p>}
                    <form
                      className="flex flex-wrap gap-2.5"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void saveLink(link.trim());
                      }}
                    >
                      <input type="password" autoComplete="off" required value={link} onChange={(e) => setLink(e.target.value)} aria-label={t("Private access link")} placeholder="https://" className={`${field} !mt-0 min-w-0 flex-[1_1_260px]`} />
                      <button type="submit" disabled={savingLink || !link.trim()} className={primaryButton}>
                        {savingLink ? t("Saving…") : hasAccessLink ? t("Replace link") : t("Save link")}
                      </button>
                      {hasAccessLink && (
                        <button type="button" disabled={savingLink} onClick={() => void saveLink("")} className={secondaryButton}>
                          {t("Remove")}
                        </button>
                      )}
                    </form>
                  </section>
                )}
              </div>
              </div>
              </>
            )}
              </>
            )}
          </>
        );
      }}
    </Loadable>
  );
}
