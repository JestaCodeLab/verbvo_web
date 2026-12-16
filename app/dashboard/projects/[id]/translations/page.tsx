"use client";

import { Paged } from "@/components/app/Pagination";
import { localeOf } from "@/lib/i18n";
import { CircleCheck, CirclePlay, CircleStop, Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { mutate } from "swr";
import { LanguagesFirst } from "@/components/app/Locked";
import { Loadable } from "@/components/app/Loadable";
import { WithFlag } from "@/components/LangFlag";
import { useLanguageName } from "@/components/app/useLanguageName";
import { ConnectionStatus } from "@/components/app/ConnectionStatus";
import { IconButton } from "@/components/app/IconAction";
import { SiteScan } from "@/components/app/SiteScan";
import { EmptyState, PageHeader } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import { Loading } from "@/components/Loading";
import { card, secondaryButton } from "@/components/styles";
import { API_URL, api, request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import type { LanguageCode } from "@/lib/languages";
import { confirmAction, toast } from "@/lib/toast";
import type { Overview, PagesOverview, SeoStatus } from "@/lib/types";

const TABS = ["pages", "new", "excluded"] as const;
type Tab = (typeof TABS)[number];

const seoChip = (t: T): Record<SeoStatus | "stopped", { label: string; style: string }> => ({
  live: { label: t("Live"), style: "bg-surface text-strong" },
  ok: { label: t("Ready"), style: "bg-success-tint text-success" },
  warn: { label: t("Needs a look"), style: "bg-gold-tint text-gold-deep" },
  bad: { label: t("Blocked"), style: "bg-danger/10 text-danger" },
  stopped: { label: t("Stopped"), style: "bg-danger/10 text-danger" },
});

function ago(t: T, iso: string | null) {
  if (!iso) return "";
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return t("just now");
  if (minutes < 60) return t("{n} min ago", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("{n} h ago", { n: hours });
  return new Date(iso).toLocaleDateString(localeOf(t.lang), { day: "numeric", month: "short" });
}

export default function TranslationsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Translations />
    </Suspense>
  );
}

function Translations() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const overview = useApi<Overview>(`projects/${id}`);
  // Started here, beside the project, so the pages list loads at the same time instead of after it. The screen below asks for
  // the same address and finds it already on its way.
  useApi<PagesOverview>(`projects/${id}/pages`, { revalidateOnFocus: true });
  return (
    <Loadable swr={overview}>
      {({ project }) =>
        project.languagesSet ? (
          <Screen id={id} />
        ) : (
          <>
            <PageHeader title={t("Translations")} text={t("Every page on your site, and how far along it is in each language.")} />
            <LanguagesFirst href={`/dashboard/projects/${id}/languages`} what={t("Pages are translated into the languages you choose, so you need at least one language first.")} />
          </>
        )
      }
    </Loadable>
  );
}

function Screen({ id }: { id: string }) {
  const t = useT();
  const router = useRouter();
  const query = useSearchParams();
  const tab: Tab = TABS.find((x) => x === query.get("tab")) ?? "pages";
  const key = `projects/${id}/pages`;
  const data = useApi<PagesOverview>(key, { revalidateOnFocus: true });
  const project = useApi<Overview>(`projects/${id}`);
  const host = (project.data?.project.siteUrl ?? "").replace(/^https?:\/\//i, "").replace(/\/.*$/, "");

  async function exportCsv() {
    try {
      const response = await fetch(`${API_URL}/v1/projects/${id}/translations/export.csv`, { credentials: "include" });
      if (!response.ok) throw new Error();
      const url = URL.createObjectURL(await response.blob());
      Object.assign(document.createElement("a"), { href: url, download: "translations.csv" }).click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t("Couldn’t export the translations"));
    }
  }

  return (
    <Loadable swr={data}>
      {(d) => {
        const waiting = d.inbox.length;
        const tabs: [Tab, string, string][] = [
          ["pages", t("Pages"), String(d.pages.length)],
          ["new", t("New pages"), String(waiting)],
          ["excluded", t("Not translated"), String(d.excluded.length)],
        ];
        const go = (next: Tab) => router.replace(next === "pages" ? `/dashboard/projects/${id}/translations` : `/dashboard/projects/${id}/translations?tab=${next}`, { scroll: false });
        const showNew = tab === "new" || (tab === "pages" && waiting > 0);
        return (
          <>
            <PageHeader title={t("Translations")} text={t("Every page on your site, and how far along it is in each language.")}>
              <div className="flex flex-wrap gap-2.5">
                <Link href={`/dashboard/projects/${id}/translations/strings`} className={secondaryButton}>
                  {t("All strings")}
                </Link>
                {d.pages.length > 0 && <SiteScan id={id} host={host} canEdit={d.role === "owner" || d.role === "admin" || d.role === "translator"} compact />}
                <button type="button" onClick={exportCsv} className={secondaryButton}>
                  {t("Export")}
                </button>
              </div>
            </PageHeader>

            <div className="mb-[18px]">
              <ConnectionStatus connections={project.data?.project.connections ?? {}} />
            </div>

            <div role="tablist" aria-label={t("Translations")} className="mb-[18px] flex gap-1 border-b border-edge">
              {tabs.map(([key, label, count]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => go(key)} className="-mb-px border-b-2 border-transparent px-3.5 py-2.5 text-sm font-semibold text-muted transition-colors aria-selected:border-ink aria-selected:text-ink">
                  {label}{" "}
                  <span className={key === "new" && waiting ? "ms-1 rounded-full bg-[#d9480f] px-[7px] py-px text-[11px] font-bold text-white" : "ms-1 font-medium text-muted"}>{count}</span>
                </button>
              ))}
            </div>

            <ShowAiSetting id={id} on={d.showAi} canEdit={d.role === "owner" || d.role === "admin"} onChange={() => mutate(key)} />

            {showNew && <Inbox id={id} d={d} onChange={() => mutate(key)} />}
            {tab === "pages" && <PagesTable id={id} d={d} host={host} onChange={() => mutate(key)} />}
            {tab === "excluded" && <Excluded id={id} d={d} onChange={() => mutate(key)} />}
          </>
        );
      }}
    </Loadable>
  );
}

function ShowAiSetting({ id, on, canEdit, onChange }: { id: string; on: boolean; canEdit: boolean; onChange: () => void }) {
  const t = useT();
  async function set(showAi: boolean) {
    const { error } = await request("PATCH", `projects/${id}/seo/settings`, { showAi });
    if (error) return void toast.error(t("Couldn’t save that"), t(error));
    toast.success(showAi ? t("AI translations now show right away") : t("AI translations now wait for your approval"));
    onChange();
  }
  return (
    <div className={`${card} mb-[18px] flex flex-wrap items-center justify-between gap-3 px-[18px] py-3.5`}>
      <div className="min-w-0 flex-[1_1_320px]">
        <b className="text-[15px]">{t("Show AI translations right away")}</b>
        <p className="mt-[3px] text-[13px] text-muted">{on ? t("Visitors see a page fully translated. You can still review and correct any sentence afterwards.") : t("Visitors see the original text for any sentence you haven’t approved yet, so a page can be part translated.")}</p>
      </div>
      <div role="radiogroup" aria-label={t("Show AI translations right away")} className="flex gap-1 rounded-lg bg-surface p-[3px]">
        {(
          [
            [true, t("On")],
            [false, t("Off")],
          ] as const
        ).map(([k, label]) => (
          <button key={label} type="button" role="radio" aria-checked={on === k} disabled={!canEdit} onClick={() => on !== k && set(k)} className="rounded-md px-[14px] py-[7px] text-[13px] font-semibold text-muted transition-colors disabled:opacity-60 aria-checked:bg-card aria-checked:text-ink aria-checked:shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Inbox({ id, d, onChange }: { id: string; d: PagesOverview; onChange: () => void }) {
  const t = useT();
  const name = useLanguageName();
  const n = t.n;
  const canEdit = d.role === "owner" || d.role === "admin";
  const [off, setOff] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState("");
  const chosen = (pageId: string) => d.targetLangs.filter((l) => !off[`${pageId}:${l}`]);
  const cost = (words: number | null, pageId: string) => (words === null ? t("Counted when translated") : chosen(pageId).length ? t("Uses {n} words", { n: n(words * chosen(pageId).length) }) : t("Pick a language"));

  async function decide(pageId: string, action: "translate" | "exclude" | "later", title: string) {
    if (action === "translate") {
      const words = d.inbox.find((p) => p.id === pageId)?.words ?? null;
      const ok = await confirmAction({
        title: t("Translate {title}?", { title }),
        text: words === null ? t("It will be translated into {n} languages. Words are counted once it’s done.", { n: chosen(pageId).length }) : t("It will be translated into {n} languages and use {words} words.", { n: chosen(pageId).length, words: n(words * chosen(pageId).length) }),
        confirmLabel: t("Translate"),
      });
      if (!ok) return;
    }
    if (action === "exclude" && !(await confirmAction({ title: t("Don’t translate {title}?", { title }), text: t("It stays in {language}, uses no words and is left out of the sitemap.", { language: name(d.sourceLang) }), confirmLabel: t("Don’t translate"), danger: true }))) return;
    setBusy(pageId);
    const { error } = await api(`projects/${id}/pages/${pageId}/decision`, { action, langs: action === "translate" ? chosen(pageId) : undefined });
    setBusy("");
    if (error) return void toast.error(t("That didn’t work"), t(error));
    if (action === "translate") toast.success(t("Translating {title}", { title }), t("SEO autopilot will check it next."));
    if (action === "exclude") toast.info(t("{title} stays in {language}", { title, language: name(d.sourceLang) }), t("You can translate it again from the Not translated tab."));
    onChange();
    mutate(`projects/${id}/seo`);
  }
  async function translateAll() {
    const open = d.inbox.filter((p) => chosen(p.id).length);
    const ok = await confirmAction({
      title: open.length === 1 ? t("Translate 1 page?") : t("Translate {n} pages?", { n: open.length }),
      text: openWords ? t("They will use about {words} words in total.", { words: n(openWords) }) : undefined,
      confirmLabel: t("Translate all"),
    });
    if (!ok) return;
    setBusy("all");
    for (const p of open) {
      const { error } = await api(`projects/${id}/pages/${p.id}/decision`, { action: "translate", langs: chosen(p.id) });
      if (error) {
        toast.error(t("Couldn’t translate {title}", { title: p.title }), t(error));
        break;
      }
    }
    setBusy("");
    toast.success(open.length === 1 ? t("Translating 1 page") : t("Translating {n} pages", { n: open.length }));
    onChange();
    mutate(`projects/${id}/seo`);
  }
  async function setPolicy(newPages: "ask" | "auto") {
    const { error } = await request("PATCH", `projects/${id}/seo/settings`, { newPages });
    if (error) return void toast.error(t("Couldn’t save that"), t(error));
    onChange();
  }

  const openWords = d.inbox.reduce((sum, p) => sum + (p.words ?? 0) * chosen(p.id).length, 0);
  return (
    <section className={`${card} mb-[18px] overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hair px-[18px] py-4">
        <div>
          <h2 className="text-lg">{t("New pages found")}</h2>
          <p className="mt-[3px] text-[13px] text-muted">{t("Nothing is translated or charged until you choose. Translated pages then go through SEO autopilot.")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-muted">{t("When a new page is found:")}</span>
          <div role="radiogroup" aria-label={t("When a new page is found")} className="flex gap-1 rounded-lg bg-surface p-[3px]">
            {(
              [
                ["ask", t("Ask me first")],
                ["auto", t("Translate automatically")],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="radio" aria-checked={d.policy === k} disabled={!canEdit} onClick={() => setPolicy(k)} className="rounded-md px-[11px] py-[7px] text-[13px] font-semibold text-muted transition-colors disabled:opacity-60 aria-checked:bg-card aria-checked:text-ink aria-checked:shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {d.inbox.length === 0 && <EmptyState icon={CircleCheck} title={t("You’re all caught up")} text={t("New pages show up here as soon as your site reports them.")} />}
      {d.inbox.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center gap-4 border-b border-hair px-[18px] py-3.5">
          <div className="min-w-0 flex-[1_1_260px]">
            <div className="flex flex-wrap items-center gap-2">
              <b className="text-[15px] break-words">{p.title}</b>
              <span className="rounded-md bg-surface px-[7px] py-[3px] text-[11px] font-bold text-strong">{p.source}</span>
            </div>
            <p className="mt-[3px] font-mono text-[13px] break-all text-muted">{p.path}</p>
            <p className="mt-1 text-[12.5px] text-muted">
              {p.words !== null ? `${t("{n} words", { n: n(p.words) })} · ` : ""}{t("found {when}", { when: ago(t, p.at) })}
            </p>
          </div>
          <div role="group" aria-label={t("Languages to translate into")} className="flex items-center gap-1.5">
            {d.targetLangs.map((l) => (
              <button key={l} type="button" aria-pressed={!off[`${p.id}:${l}`]} title={name(l)} disabled={!canEdit} onClick={() => setOff({ ...off, [`${p.id}:${l}`]: !off[`${p.id}:${l}`] })} className="min-w-10 rounded-lg border border-dashed border-line-strong bg-card px-2 py-[7px] text-xs font-bold text-muted uppercase transition-colors aria-pressed:border-solid aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
                {l}
              </button>
            ))}
          </div>
          <p className="w-[130px] text-end text-[12.5px] text-muted max-lg:w-auto">{cost(p.words, p.id)}</p>
          {canEdit && (
            <div className="flex min-w-[236px] items-center justify-end gap-2">
              <button type="button" disabled={busy === p.id} onClick={() => decide(p.id, "later", p.title)} className="px-1.5 py-2 text-[13px] font-semibold text-muted hover:text-ink">
                {t("Later")}
              </button>
              <button type="button" disabled={busy === p.id} onClick={() => decide(p.id, "exclude", p.title)} className="rounded-lg border border-line-strong bg-card px-3 py-2 text-[13px] font-semibold transition hover:bg-surface active:scale-[0.98]">
                {t("Don’t translate")}
              </button>
              <button type="button" disabled={busy === p.id || !chosen(p.id).length} onClick={() => decide(p.id, "translate", p.title)} className="rounded-lg bg-gold px-3.5 py-2 text-[13px] font-semibold text-ink transition hover:bg-[#f0b800] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-line disabled:text-muted">
                {busy === p.id ? t("Translating…") : t("Translate")}
              </button>
            </div>
          )}
        </div>
      ))}
      {canEdit && d.inbox.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-paper px-[18px] py-3">
          <span className="text-[13px] text-muted">
            {t("{n} pages waiting", { n: d.inbox.length })}{openWords ? ` · ${t("{n} words if translated as selected", { n: n(openWords) })}` : ""}
          </span>
          <button type="button" disabled={busy === "all"} onClick={translateAll} className="rounded-lg bg-ink px-3.5 py-[9px] text-[13px] font-semibold text-white transition hover:bg-charcoal active:scale-[0.98] disabled:opacity-60">
            {busy === "all" ? t("Translating…") : t("Translate all as selected")}
          </button>
        </div>
      )}
    </section>
  );
}

function PagesTable({ id, d, host, onChange }: { id: string; d: PagesOverview; host: string; onChange: () => void }) {
  const t = useT();
  const name = useLanguageName();
  const n = t.n;
  const chips = seoChip(t);
  const [q, setQ] = useState("");
  const canEdit = d.role === "owner" || d.role === "admin";
  const rows = d.pages.filter((p) => !q.trim() || `${p.title} ${p.path}`.toLowerCase().includes(q.trim().toLowerCase()));
  const langs: LanguageCode[] = d.targetLangs;

  async function toggle(pageId: string, stopped: boolean, title: string) {
    if (stopped && !(await confirmAction({ title: t("Stop translating {title}?", { title }), text: t("Existing translations stay live. New changes aren’t translated."), confirmLabel: t("Stop translating"), danger: true }))) return;
    const { error } = await api(`projects/${id}/pages/${pageId}/stop`, { stopped });
    if (error) return void toast.error(t("That didn’t work"), t(error));
    toast.info(stopped ? t("Stopped translating {title}", { title }) : t("Resumed {title}", { title }), stopped ? t("Existing translations stay live. New changes aren’t translated.") : undefined);
    onChange();
  }

  return (
    <section className={`${card} overflow-hidden`}>
      <div className="flex items-center gap-2.5 border-b border-hair px-4 py-3">
        <label className="flex flex-1 items-center gap-2 rounded-lg border border-line-strong px-3 focus-within:outline-2 focus-within:outline-gold-deep">
          <Search size={16} aria-hidden="true" className="text-muted" />
          <input aria-label={t("Search pages")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search pages or URLs")} className="min-w-0 flex-1 bg-transparent py-[9px] text-sm outline-none" />
        </label>
        <span className="text-[13px] whitespace-nowrap text-muted">
          {d.pages.length === 1 ? t("1 page") : t("{n} pages", { n: d.pages.length })} · {langs.length === 1 ? t("{n} language", { n: 1 }) : t("{n} languages", { n: langs.length })}
        </span>
      </div>
      {d.pages.length === 0 ? (
        <SiteScan id={id} host={host} canEdit={canEdit} />
      ) : (
        <Paged items={rows}>{(pageRows) => (
<div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-start text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3">
            <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col">{t("Page")}</th>
                <th scope="col">{t("Words")}</th>
                {langs.map((l) => (
                  <th key={l} scope="col">
                    <WithFlag code={l}>{name(l)}</WithFlag>
                  </th>
                ))}
                <th scope="col">{t("SEO")}</th>
                <th scope="col" className="text-end">
                  {t("Actions")}
                </th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((p) => (
                <tr key={p.id} className="border-t border-hair transition-colors hover:bg-surface">
                  <td className="max-w-[280px]">
                    <Link href={`/dashboard/projects/${id}/translations/${p.id}`} className="block truncate font-semibold hover:underline">
                      {p.title}
                    </Link>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted">{p.path}</p>
                  </td>
                  <td className="text-[13px] text-strong">{p.words !== null ? n(p.words) : "—"}</td>
                  {langs.map((l) => {
                    const entry = p.langs.find((x) => x.lang === l);
                    return (
                      <td key={l}>
                        {entry ? (
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-[54px] rounded-sm bg-hair">
                              <div className={`h-1.5 rounded-sm transition-[width] duration-500 ${entry.pct === 100 ? "bg-success" : "bg-gold"}`} style={{ width: `${entry.pct}%` }} />
                            </div>
                            <span className={`text-[12.5px] font-semibold ${entry.pct === 100 ? "text-success" : "text-gold-deep"}`}>{entry.pct === 100 ? t("Done") : `${entry.pct}%`}</span>
                          </div>
                        ) : (
                          <span className="text-[12.5px] text-muted">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td>{p.seo ? <span className={`inline-block rounded-full px-[9px] py-1 text-xs font-bold whitespace-nowrap ${chips[p.seo].style}`}>{chips[p.seo].label}</span> : <span className="text-muted">—</span>}</td>
                  <td className="text-end whitespace-nowrap">
                    {canEdit && p.id !== "other" && (
                      <IconButton
                        label={p.stopped ? t("Resume translating {title}", { title: p.title }) : t("Stop translating {title}", { title: p.title })}
                        tone={p.stopped ? "default" : "danger"}
                        onClick={() => toggle(p.id, !p.stopped, p.title)}
                        icon={p.stopped ? <CirclePlay size={16} aria-hidden="true" /> : <CircleStop size={16} aria-hidden="true" />}
                      />
                    )}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr className="border-t border-hair">
                  <td colSpan={langs.length + 4}>
                    <EmptyState icon={Search} title={t("No pages match")} text={t("Try a different word or part of the address.")} action={<button type="button" onClick={() => setQ("")} className={secondaryButton}>{t("Clear search")}</button>} />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
)}</Paged>
      )}
    </section>
  );
}

function Excluded({ id, d, onChange }: { id: string; d: PagesOverview; onChange: () => void }) {
  const t = useT();
  const name = useLanguageName();
  const canEdit = d.role === "owner" || d.role === "admin";
  return (
    <section className={`${card} overflow-hidden`}>
      <div className="border-b border-hair px-[18px] py-4">
        <h2 className="text-lg">{t("Not translated")}</h2>
        <p className="mt-[3px] text-[13px] text-muted">{t("These pages stay in {language} only. They use no words and are left out of language sitemaps and hreflang.", { language: name(d.sourceLang) })}</p>
      </div>
      {d.excluded.length === 0 ? (
        <EmptyState icon={ShieldCheck} title={t("Every page is being translated")} text={t("Pages you choose not to translate will be listed here.")} />
      ) : (
        <Paged items={d.excluded}>{(pageRows) => (
<table className="w-full text-start text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3">
          <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
            <tr>
              <th scope="col">{t("Page")}</th>
              <th scope="col">{t("Why")}</th>
              <th scope="col">
                <span className="sr-only">{t("Action")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((x) => (
              <tr key={x.id} className="border-t border-hair">
                <td>
                  <p className="font-semibold">{x.title}</p>
                  <p className="mt-0.5 font-mono text-xs text-muted">{x.path}</p>
                </td>
                <td className="text-[13px] text-strong">{x.why}</td>
                <td className="text-end">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={async () => {
                        const { error } = await api(`projects/${id}/pages/${x.id}/decision`, { action: "restore" });
                        if (error) return void toast.error(t("That didn’t work"), t(error));
                        toast.success(t("{title} moved to New pages", { title: x.title }), t("Choose its languages there."));
                        onChange();
                      }}
                      className="text-[13px] font-semibold text-gold-deep hover:underline"
                    >
                      {t("Translate again")}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
)}</Paged>
      )}
    </section>
  );
}

