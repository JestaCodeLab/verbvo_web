"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { mutate } from "swr";
import { Loadable } from "@/components/app/Loadable";
import { card, darkButton, secondaryButton } from "@/components/styles";
import { Switch } from "@/components/Switch";
import { api, request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import { LANGUAGES } from "@/lib/languages";
import { confirmAction, toast } from "@/lib/toast";
import type { LanguageCode } from "@/lib/languages";
import type { PageDetails, StringStatus } from "@/lib/types";

const PILL: Record<StringStatus, { label: string; style: string }> = {
  ai: { label: "Waiting for approval", style: "bg-[#f1f1ec] text-[#3a3f47]" },
  edited: { label: "Edited by your team", style: "bg-[#eef2ff] text-[#3549a8]" },
  approved: { label: "Approved", style: "bg-success-tint text-success" },
  missing: { label: "Not translated yet", style: "bg-[#fdecea] text-danger" },
};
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
  const router = useRouter();
  const canEdit = d.role === "owner" || d.role === "admin";
  const canReview = canEdit || d.role === "translator";
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState("");
  const real = d.page.id !== "other";
  const current = d.cards.find((c) => c.lang === lang);
  const langName = lang ? LANGUAGES[lang] : "";
  const stopped = d.page.stopped;

  async function stopToggle(next: boolean) {
    const { error } = await api(`projects/${id}/pages/${d.page.id}/stop`, { stopped: next });
    if (error) return void toast.error("That didn’t work", error);
    toast.info(next ? "Translation stopped" : "Translating new changes again", next ? "Existing translations stay live." : undefined);
    refresh();
  }
  async function patch(rowId: string, body: object, done: string) {
    setBusy(rowId);
    const { error } = await request("PATCH", `projects/${id}/translations/${rowId}`, body);
    setBusy("");
    if (error) return void toast.error("Couldn’t save that", error);
    toast.success(done);
    setEditing("");
    refresh();
  }
  async function approveAll() {
    if (!lang) return;
    const { error, data } = await api<{ approved: number }>(`projects/${id}/pages/${d.page.id}/languages/${lang}/approve-all`);
    if (error) return void toast.error("That didn’t work", error);
    toast.success(`Approved ${data?.approved ?? 0} ${langName} string${data?.approved === 1 ? "" : "s"}`);
    refresh();
  }
  async function exclude() {
    if (!(await confirmAction({ title: "Don’t translate this page?", text: "It stays in the original language, uses no words and is left out of the sitemap. Translations already written are kept.", confirmLabel: "Don’t translate", danger: true }))) return;
    const { error } = await api(`projects/${id}/pages/${d.page.id}/decision`, { action: "exclude" });
    if (error) return void toast.error("That didn’t work", error);
    toast.info(`${d.page.title} stays in ${LANGUAGES[d.sourceLang]}`);
    router.replace(`/dashboard/projects/${id}/translations`);
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-3 text-[13px] text-muted">
        <Link href={`/dashboard/projects/${id}/translations`} className="font-semibold text-gold-deep hover:underline">
          Translations
        </Link>{" "}
        <span aria-hidden="true">/</span> {d.page.title}
      </nav>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[28px] break-words">{d.page.title}</h1>
            {real && <span className={`rounded-full px-[9px] py-1 text-xs font-bold ${stopped ? "bg-[#fdecea] text-danger" : "bg-success-tint text-success"}`}>{stopped ? "Translation stopped" : "Translating new changes"}</span>}
          </div>
          <p className="mt-1.5 text-sm text-muted">
            <span className="font-mono text-[13px] break-all">
              {d.page.host}
              {real ? d.page.path : ""}
            </span>
            {real ? " · " : ""}
            {d.page.words !== null ? `${d.page.words.toLocaleString("en-US")} words · ` : ""}
            {d.page.strings} strings
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {real && canEdit && (
            <button type="button" onClick={() => stopToggle(!stopped)} className={`${secondaryButton} ${stopped ? "" : "!border-[#f3c7c1] !text-danger"}`}>
              {stopped ? "Resume translating" : "Stop translating"}
            </button>
          )}
          {real && d.page.decision === "translate" && (
            <Link href={`/dashboard/projects/${id}/seo/${d.page.id}`} className={secondaryButton}>
              SEO report
            </Link>
          )}
        </div>
      </div>

      <div className="mb-5 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
        {d.cards.map((c) => {
          const on = c.lang === lang;
          const state = stopped ? ["Stopped", "bg-[#fdecea] text-danger"] : c.missing ? ["Translating", "bg-[#eef2ff] text-[#3549a8]"] : c.review ? ["Needs a look", "bg-gold-tint text-gold-deep"] : ["Ready", "bg-success-tint text-success"];
          return (
            <button key={c.lang} type="button" aria-pressed={on} onClick={() => setLang(c.lang)} className={`block w-full rounded-[14px] bg-white px-5 py-[18px] text-left transition-colors hover:border-ink ${on ? "border-2 border-ink px-[19px] py-[17px]" : "border border-line"}`}>
              <span className="flex items-center justify-between gap-2">
                <b className="font-display text-lg font-bold">{c.name}</b>
                <span className={`rounded-full px-[9px] py-1 text-xs font-bold whitespace-nowrap ${state[1]}`}>{state[0]}</span>
              </span>
              <span className="mt-1 block font-mono text-xs text-muted">{c.slug ?? `/${c.lang}`}</span>
              <span className="mt-3.5 flex items-center gap-2.5">
                <span className="h-1.5 flex-1 rounded-sm bg-[#eeeee8]">
                  <span className={`block h-1.5 rounded-sm transition-[width] duration-500 ${c.pct === 100 ? "bg-success" : "bg-gold"}`} style={{ width: `${c.pct}%` }} />
                </span>
                <b className="text-[13px]">{c.pct}%</b>
              </span>
              <span className="mt-2.5 block text-[13px] text-muted">
                {c.missing ? `${c.missing} string${c.missing === 1 ? "" : "s"} to translate · ` : ""}
                {c.review ? `${c.review} to review` : "All reviewed"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <section className={`${card} min-w-0 flex-[2_1_560px] overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eeeee8] px-4 py-3.5">
            <h2 className="text-lg">Strings · {langName}</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              {canReview && current && current.review > 0 && (
                <button type="button" onClick={approveAll} className="text-[13px] font-semibold text-gold-deep hover:underline">
                  Approve all {current.review}
                </button>
              )}
              <div role="tablist" aria-label="Filter strings" className="flex gap-1 rounded-lg bg-surface p-[3px]">
                {FILTERS.map(([k, label]) => (
                  <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className="rounded-md px-[11px] py-[7px] text-[13px] font-semibold text-muted transition-colors aria-selected:bg-white aria-selected:text-ink aria-selected:shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                    {k === "ai" ? `${label} (${d.counts.review})` : k === "missing" ? `${label} (${d.counts.missing})` : label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_th]:px-4 [&_th]:py-3">
              <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="w-[36%]">
                    {LANGUAGES[d.sourceLang]}
                  </th>
                  <th scope="col" className="w-[36%]">
                    {langName}
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {d.rows.map((r, i) => (
                  <tr key={r.id ?? `m${i}`} className="border-t border-[#eeeee8]">
                    <td className="break-words text-[#3a3f47]">{r.source}</td>
                    <td className={`break-words ${r.status === "missing" ? "text-[#8a919c] italic" : ""}`} lang={lang ?? undefined} dir="auto">
                      {editing === r.id && r.id ? (
                        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} aria-label={`Translation in ${langName}`} className="w-full resize-y rounded-lg border-2 border-ink px-3 py-2 leading-normal not-italic" />
                      ) : r.status === "missing" ? (
                        "Waiting to be translated"
                      ) : (
                        r.text
                      )}
                    </td>
                    <td>
                      <span className={`inline-block rounded-full px-[9px] py-1 text-xs font-bold whitespace-nowrap ${PILL[r.status].style}`}>{PILL[r.status].label}</span>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      {editing === r.id && r.id ? (
                        <>
                          <button type="button" disabled={busy === r.id || !draft.trim()} onClick={() => patch(r.id!, { text: draft.trim(), intent: "save" }, "Saved")} className={`${darkButton} !min-h-0 mr-1.5 rounded-lg px-3 py-[7px] text-[12.5px]`}>
                            Save
                          </button>
                          <button type="button" onClick={() => setEditing("")} className="text-[13px] font-semibold text-muted hover:text-ink">
                            Cancel
                          </button>
                        </>
                      ) : (
                        r.id &&
                        canReview && (
                          <>
                            {r.status !== "approved" && (
                              <button type="button" disabled={busy === r.id} onClick={() => patch(r.id!, { text: r.text, intent: "approve" }, "Approved")} className={`${darkButton} !min-h-0 mr-1.5 rounded-lg px-[11px] py-[7px] text-[12.5px]`}>
                                Approve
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
                              Edit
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
          {!d.rows.length && <p className="px-4 py-6 text-center text-sm text-success">{filter === "all" && !d.page.strings ? "No text has been sent for this page yet." : `Nothing here for ${langName}.`}</p>}
          <div className="flex items-center justify-between border-t border-[#eeeee8] bg-paper px-4 py-3 text-[13px] text-muted">
            <span>
              Showing {d.rows.length} of {d.total} strings
            </span>
            {d.total > d.perPage && (
              <span className="flex gap-4">
                {page > 1 && (
                  <button type="button" onClick={() => setPage(page - 1)} className="font-semibold text-gold-deep">
                    ← Previous
                  </button>
                )}
                {page * d.perPage < d.total && (
                  <button type="button" onClick={() => setPage(page + 1)} className="font-semibold text-gold-deep">
                    Next →
                  </button>
                )}
              </span>
            )}
          </div>
        </section>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          {real && (
            <section className={`${card} px-5 py-[18px]`}>
              <h2 className="mb-2 text-lg">Page settings</h2>
              <div className="flex items-center justify-between gap-3.5 border-b border-[#eeeee8] py-3 text-sm">
                <span>
                  <b>Translate new changes</b>
                  <span className="mt-0.5 block text-[13px] text-muted">When this page is edited in {LANGUAGES[d.sourceLang]}</span>
                </span>
                <Switch label="Translate new changes" checked={!stopped} disabled={!canEdit} onChange={(on) => stopToggle(!on)} />
              </div>
              {canEdit && (
                <button type="button" onClick={exclude} className="mt-3.5 text-sm font-semibold text-danger hover:underline">
                  Don’t translate this page
                </button>
              )}
            </section>
          )}
          <section className={`${card} px-5 py-[18px]`}>
            <h2 className="mb-3.5 text-lg">Activity</h2>
            {d.events.length ? (
              <ul className="flex flex-col gap-3.5 text-sm leading-snug">
                {d.events.map((e, i) => (
                  <li key={i}>
                    <b>{e.title}</b> {e.text}
                    <p className="mt-0.5 text-[13px] text-muted">{new Date(e.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Nothing yet.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
