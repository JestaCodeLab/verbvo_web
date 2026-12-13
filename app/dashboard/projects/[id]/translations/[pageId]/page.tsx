"use client";

import { localeOf } from "@/lib/i18n";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { mutate } from "swr";
import { Loadable } from "@/components/app/Loadable";
import { useLanguageName } from "@/components/app/useLanguageName";
import { EmptyState } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import { card, darkButton, secondaryButton } from "@/components/styles";
import { Clock, FileText, Inbox } from "lucide-react";
import { Switch } from "@/components/Switch";
import { api, request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import { confirmAction, toast } from "@/lib/toast";
import type { LanguageCode } from "@/lib/languages";
import type { PageDetails, StringStatus } from "@/lib/types";

const pill = (t: T): Record<StringStatus, { label: string; style: string }> => ({
  ai: { label: t("Waiting for approval"), style: "bg-surface text-strong" },
  edited: { label: t("Edited by your team"), style: "bg-[#eef2ff] text-[#3549a8]" },
  approved: { label: t("Approved"), style: "bg-success-tint text-success" },
  missing: { label: t("Not translated yet"), style: "bg-danger/10 text-danger" },
});
const FILTERS = [
  ["all", "All"],
  ["ai", "Needs review"],
  ["missing", "Not translated"],
] as const;

export default function PageDetailsPage() {
  const { id, pageId } = useParams<{ id: string; pageId: string }>();
  const [lang, setLang] = useState<LanguageCode | "">("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ ...(lang && { lang }), ...(filter !== "all" && { status: filter }), page: String(page) });
  const key = `projects/${id}/pages/${pageId}?${params}`;
  const details = useApi<PageDetails>(key, { keepPreviousData: true, revalidateOnFocus: true });
  const refresh = () => {
    mutate(key);
    mutate(`projects/${id}/pages`);
  };
  return <Loadable swr={details}>{(d) => <Details id={id} d={d} lang={lang || d.lang} setLang={(l) => (setLang(l), setPage(1))} filter={filter} setFilter={(f) => (setFilter(f), setPage(1))} page={page} setPage={setPage} refresh={refresh} />}</Loadable>;
}

function Details({ id, d, lang, setLang, filter, setFilter, page, setPage, refresh }: { id: string; d: PageDetails; lang: LanguageCode | null; setLang: (l: LanguageCode) => void; filter: (typeof FILTERS)[number][0]; setFilter: (f: (typeof FILTERS)[number][0]) => void; page: number; setPage: (n: number) => void; refresh: () => void }) {
  const t = useT();
  const name = useLanguageName();
  const PILL = pill(t);
  const filterLabel = { all: t("All"), ai: t("Needs review"), missing: t("Not translated") };
  const router = useRouter();
  const canEdit = d.role === "owner" || d.role === "admin";
  const canReview = canEdit || d.role === "translator";
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState("");
  const real = d.page.id !== "other";
  const current = d.cards.find((c) => c.lang === lang);
  const langName = lang ? name(lang) : "";
  const stopped = d.page.stopped;

  async function stopToggle(next: boolean) {
    if (next && !(await confirmAction({ title: t("Stop translating this page?"), text: t("Existing translations stay live. New changes aren’t translated."), confirmLabel: t("Stop translating"), danger: true }))) return;
    const { error } = await api(`projects/${id}/pages/${d.page.id}/stop`, { stopped: next });
    if (error) return void toast.error(t("That didn’t work"), t(error));
    toast.info(next ? t("Translation stopped") : t("Translating new changes again"), next ? t("Existing translations stay live.") : undefined);
    refresh();
  }
  async function patch(rowId: string, body: object, done: string) {
    if ((body as { intent?: string }).intent === "approve" && !(await confirmAction({ title: t("Approve this translation?"), text: t("It goes live for your visitors."), confirmLabel: t("Approve") }))) return;
    setBusy(rowId);
    const { error } = await request("PATCH", `projects/${id}/translations/${rowId}`, body);
    setBusy("");
    if (error) return void toast.error(t("Couldn’t save that"), t(error));
    toast.success(t(done));
    setEditing("");
    refresh();
  }
  async function approveAll() {
    if (!lang) return;
    if (!(await confirmAction({ title: t("Approve all {n} {language} strings?", { n: current?.review ?? 0, language: langName }), text: t("They go live for your visitors."), confirmLabel: t("Approve all") }))) return;
    const { error, data } = await api<{ approved: number }>(`projects/${id}/pages/${d.page.id}/languages/${lang}/approve-all`);
    if (error) return void toast.error(t("That didn’t work"), t(error));
    toast.success(data?.approved === 1 ? t("Approved 1 {language} string", { language: langName }) : t("Approved {n} {language} strings", { n: data?.approved ?? 0, language: langName }));
    refresh();
  }
  async function exclude() {
    if (!(await confirmAction({ title: t("Don’t translate this page?"), text: t("It stays in the original language, uses no words and is left out of the sitemap. Translations already written are kept."), confirmLabel: t("Don’t translate"), danger: true }))) return;
    const { error } = await api(`projects/${id}/pages/${d.page.id}/decision`, { action: "exclude" });
    if (error) return void toast.error(t("That didn’t work"), t(error));
    toast.info(t("{title} stays in {language}", { title: d.page.title, language: name(d.sourceLang) }));
    router.replace(`/dashboard/projects/${id}/translations`);
  }

  return (
    <>
      <nav aria-label={t("Breadcrumb")} className="mb-3 text-[13px] text-muted">
        <Link href={`/dashboard/projects/${id}/translations`} className="font-semibold text-gold-deep hover:underline">
          {t("Translations")}
        </Link>{" "}
        <span aria-hidden="true">/</span> {d.page.title}
      </nav>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[28px] break-words">{d.page.title}</h1>
            {real && <span className={`rounded-full px-[9px] py-1 text-xs font-bold ${stopped ? "bg-danger/10 text-danger" : "bg-success-tint text-success"}`}>{stopped ? t("Translation stopped") : t("Translating new changes")}</span>}
          </div>
          <p className="mt-1.5 text-sm text-muted">
            <span className="font-mono text-[13px] break-all">
              {d.page.host}
              {real ? d.page.path : ""}
            </span>
            {real ? " · " : ""}
            {d.page.words !== null ? `${t("{n} words", { n: t.n(d.page.words) })} · ` : ""}
            {t("{n} strings", { n: d.page.strings })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {real && canEdit && (
            <button type="button" onClick={() => stopToggle(!stopped)} className={`${secondaryButton} ${stopped ? "" : "!border-danger/30 !text-danger"}`}>
              {stopped ? t("Resume translating") : t("Stop translating")}
            </button>
          )}
          {real && d.page.decision === "translate" && (
            <Link href={`/dashboard/projects/${id}/seo/${d.page.id}`} className={secondaryButton}>
              {t("SEO report")}
            </Link>
          )}
        </div>
      </div>

      <div className="mb-5 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
        {d.cards.map((c) => {
          const on = c.lang === lang;
          const state = stopped ? [t("Stopped"), "bg-danger/10 text-danger"] : c.missing ? [t("Translating"), "bg-[#eef2ff] text-[#3549a8]"] : c.review ? [t("Needs a look"), "bg-gold-tint text-gold-deep"] : [t("Ready"), "bg-success-tint text-success"];
          return (
            <button key={c.lang} type="button" aria-pressed={on} onClick={() => setLang(c.lang)} className={`block w-full rounded-[14px] bg-card px-5 py-[18px] text-start transition-colors hover:border-ink ${on ? "border-2 border-ink px-[19px] py-[17px]" : "border border-line"}`}>
              <span className="flex items-center justify-between gap-2">
                <b className="font-display text-lg font-bold">{name(c.lang)}</b>
                <span className={`rounded-full px-[9px] py-1 text-xs font-bold whitespace-nowrap ${state[1]}`}>{state[0]}</span>
              </span>
              <span className="mt-1 block font-mono text-xs text-muted">{c.slug ?? `/${c.lang}`}</span>
              <span className="mt-3.5 flex items-center gap-2.5">
                <span className="h-1.5 flex-1 rounded-sm bg-hair">
                  <span className={`block h-1.5 rounded-sm transition-[width] duration-500 ${c.pct === 100 ? "bg-success" : "bg-gold"}`} style={{ width: `${c.pct}%` }} />
                </span>
                <b className="text-[13px]">{c.pct}%</b>
              </span>
              <span className="mt-2.5 block text-[13px] text-muted">
                {c.missing ? `${c.missing === 1 ? t("1 string to translate") : t("{n} strings to translate", { n: c.missing })} · ` : ""}
                {c.review ? t("{n} to review", { n: c.review }) : t("All reviewed")}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <section className={`${card} min-w-0 flex-[2_1_560px] overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hair px-4 py-3.5">
            <h2 className="text-lg">{t("Strings · {language}", { language: langName })}</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              {canReview && current && current.review > 0 && (
                <button type="button" onClick={approveAll} className="text-[13px] font-semibold text-gold-deep hover:underline">
                  {t("Approve all {n}", { n: current.review })}
                </button>
              )}
              <div role="tablist" aria-label={t("Filter strings")} className="flex gap-1 rounded-lg bg-surface p-[3px]">
                {FILTERS.map(([k]) => (
                  <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className="rounded-md px-[11px] py-[7px] text-[13px] font-semibold text-muted transition-colors aria-selected:bg-card aria-selected:text-ink aria-selected:shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                    {k === "ai" ? `${filterLabel.ai} (${d.counts.review})` : k === "missing" ? `${filterLabel.missing} (${d.counts.missing})` : filterLabel.all}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-start text-sm [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_th]:px-4 [&_th]:py-3">
              <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="w-[36%]">
                    {name(d.sourceLang)}
                  </th>
                  <th scope="col" className="w-[36%]">
                    {langName}
                  </th>
                  <th scope="col">{t("Status")}</th>
                  <th scope="col">
                    <span className="sr-only">{t("Actions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {d.rows.map((r, i) => (
                  <tr key={r.id ?? `m${i}`} className="border-t border-hair">
                    <td className="break-words text-strong">{r.source}</td>
                    <td className={`break-words ${r.status === "missing" ? "text-muted italic" : ""}`} lang={lang ?? undefined} dir="auto">
                      {editing === r.id && r.id ? (
                        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} aria-label={t("Translation in {language}", { language: langName })} className="w-full resize-y rounded-lg border-2 border-ink px-3 py-2 leading-normal not-italic" />
                      ) : r.status === "missing" ? (
                        t("Waiting to be translated")
                      ) : (
                        r.text
                      )}
                    </td>
                    <td>
                      <span className={`inline-block rounded-full px-[9px] py-1 text-xs font-bold whitespace-nowrap ${PILL[r.status].style}`}>{PILL[r.status].label}</span>
                    </td>
                    <td className="text-end whitespace-nowrap">
                      {editing === r.id && r.id ? (
                        <>
                          <button type="button" disabled={busy === r.id || !draft.trim()} onClick={() => patch(r.id!, { text: draft.trim(), intent: "save" }, "Saved")} className={`${darkButton} !min-h-0 me-1.5 rounded-lg px-3 py-[7px] text-[12.5px]`}>
                            {t("Save")}
                          </button>
                          <button type="button" onClick={() => setEditing("")} className="text-[13px] font-semibold text-muted hover:text-ink">
                            {t("Cancel")}
                          </button>
                        </>
                      ) : (
                        r.id &&
                        canReview && (
                          <>
                            {r.status !== "approved" && (
                              <button type="button" disabled={busy === r.id} onClick={() => patch(r.id!, { text: r.text, intent: "approve" }, "Approved")} className={`${darkButton} !min-h-0 me-1.5 rounded-lg px-[11px] py-[7px] text-[12.5px]`}>
                                {t("Approve")}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(r.id!);
                                setDraft(r.text);
                              }}
                              className="text-[13px] font-semibold text-gold-deep hover:underline"
                            >
                              {t("Edit")}
                            </button>
                          </>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!d.rows.length &&
            (filter === "all" && !d.page.strings ? (
              <EmptyState icon={FileText} title={t("No text yet")} text={t("No text has been sent for this page yet.")} />
            ) : (
              <EmptyState icon={Inbox} title={t("Nothing here")} text={t("Nothing here for {language}.", { language: langName })} />
            ))}
          <div className="flex items-center justify-between border-t border-hair bg-paper px-4 py-3 text-[13px] text-muted">
            <span>
              {t("Showing {n} of {total} strings", { n: d.rows.length, total: d.total })}
            </span>
            {d.total > d.perPage && (
              <span className="flex gap-4">
                {page > 1 && (
                  <button type="button" onClick={() => setPage(page - 1)} className="font-semibold text-gold-deep">
                    {t("← Previous")}
                  </button>
                )}
                {page * d.perPage < d.total && (
                  <button type="button" onClick={() => setPage(page + 1)} className="font-semibold text-gold-deep">
                    {t("Next →")}
                  </button>
                )}
              </span>
            )}
          </div>
        </section>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          {real && (
            <section className={`${card} px-5 py-[18px]`}>
              <h2 className="mb-2 text-lg">{t("Page settings")}</h2>
              <div className="flex items-center justify-between gap-3.5 border-b border-hair py-3 text-sm">
                <span>
                  <b>{t("Translate new changes")}</b>
                  <span className="mt-0.5 block text-[13px] text-muted">{t("When this page is edited in {language}", { language: name(d.sourceLang) })}</span>
                </span>
                <Switch label={t("Translate new changes")} checked={!stopped} disabled={!canEdit} onChange={(on) => stopToggle(!on)} />
              </div>
              {canEdit && (
                <button type="button" onClick={exclude} className="mt-3.5 text-sm font-semibold text-danger hover:underline">
                  {t("Don’t translate this page")}
                </button>
              )}
            </section>
          )}
          <section className={`${card} px-5 py-[18px]`}>
            <h2 className="mb-3.5 text-lg">{t("Activity")}</h2>
            {d.events.length ? (
              <ul className="flex flex-col gap-3.5 text-sm leading-snug">
                {d.events.map((e, i) => (
                  <li key={i}>
                    <b>{e.title}</b> {e.text}
                    <p className="mt-0.5 text-[13px] text-muted">{new Date(e.at).toLocaleString(localeOf(t.lang), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Clock} title={t("No activity yet")} text={t("Changes to this page will be listed here.")} />
            )}
          </section>
        </div>
      </div>
    </>
  );
}
