"use client";

import { Paged } from "@/components/app/Pagination";
import { localeOf } from "@/lib/i18n";
import { ArrowLeft, Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { mutate } from "swr";
import { Loadable } from "@/components/app/Loadable";
import { EmptyState } from "@/components/app/ui";
import { LangFlag } from "@/components/LangFlag";
import { useLanguageName } from "@/components/app/useLanguageName";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import { card, darkButton, field, primaryButton, secondaryButton } from "@/components/styles";
import { request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import type { LanguageCode } from "@/lib/languages";
import { Languages } from "lucide-react";
import { confirmAction, toast } from "@/lib/toast";
import type { SeoCheck, SeoReport } from "@/lib/types";

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;
const dot = { ok: "bg-success", warn: "bg-gold", bad: "bg-danger" };

const list = (t: T, names: string[]) => (names.length > 1 ? t("{list} and {last}", { list: names.slice(0, -1).join(", "), last: names[names.length - 1] }) : (names[0] ?? ""));

function Mark({ pass, size = 20 }: { pass: boolean; size?: number }) {
  return (
    <span style={{ width: size, height: size }} className={`flex flex-none items-center justify-center rounded-full text-[11px] font-bold ${pass ? "bg-success-tint text-success" : "bg-gold text-ink"}`}>
      {pass ? <Check size={size * 0.6} strokeWidth={3} aria-hidden="true" /> : "!"}
    </span>
  );
}

/** A heading that opens and closes the section under it. */
function Fold({ title, summary, open, onToggle, children }: { title: string; summary: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  const t = useT();
  return (
    <section className={`${card} overflow-hidden`}>
      <h2>
        <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-11 w-full items-center gap-3 px-5 py-4 text-start">
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[17px] font-bold tracking-tight">{title}</span>
            <span className="mt-0.5 block font-sans text-[13px] font-normal tracking-normal text-muted">{summary}</span>
          </span>
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-gold-deep">
            {open ? t("Hide") : t("Show")}
            <ChevronDown size={16} aria-hidden="true" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
      </h2>
      {open && <div className="border-t border-hair">{children}</div>}
    </section>
  );
}

export default function SeoReportPage() {
  const { id, pageId } = useParams<{ id: string; pageId: string }>();
  const key = `projects/${id}/seo/pages/${pageId}`;
  const report = useApi<SeoReport>(key, { revalidateOnFocus: true });
  return <Loadable swr={report}>{(data) => <Report id={id} pageKey={key} data={data} />}</Loadable>;
}

/** The search preview and the title and description boxes. Remounted when the saved text changes, so it starts from it. */
function Editor({ current, host, canEdit, busy, regenerate, save }: { current: SeoReport["langs"][number]; host: string; canEdit: boolean; busy: string; regenerate: () => void; save: (title: string, description: string) => void }) {
  const t = useT();
  const name = useLanguageName();
  const [title, setTitle] = useState(current.title);
  const [description, setDescription] = useState(current.description);
  const tLen = title.length;
  const dLen = description.length;
  const dirty = title !== current.title || description !== current.description;
  return (
    <div className={`${card} min-w-0 p-5`}>
      <p className="mb-2 text-xs font-semibold tracking-[0.06em] text-muted uppercase">{t("Search preview · generated")}</p>
      <div className="rounded-xl border border-hair p-4">
        <div className="text-[13px] break-all text-success">
          {host} › {current.path.split("/").filter(Boolean).join(" › ")}
        </div>
        <div className="my-1 text-[19px] leading-snug break-words text-serp">{title || t("Untitled")}</div>
        <div className="text-sm leading-normal break-words text-body">{description}</div>
      </div>
      <div className="mt-3.5 grid grid-cols-2 gap-3">
        {[
          [t("Title"), tLen, TITLE_MAX],
          [t("Description"), dLen, DESCRIPTION_MAX],
        ].map(([label, len, max]) => {
          const bad = (len as number) > (max as number) || len === 0;
          return (
            <div key={label as string}>
              <div className="mb-1.5 flex justify-between text-[12.5px]">
                <span className="text-muted">{label}</span>
                <b className={bad ? "text-danger" : "text-success"}>
                  {len} / {max}
                </b>
              </div>
              <div className="h-1.5 rounded-sm bg-hair">
                <div className={`h-1.5 rounded-sm transition-[width] duration-300 ${bad ? "bg-danger" : "bg-success"}`} style={{ width: `${Math.min(100, ((len as number) / (max as number)) * 100)}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-[18px] flex flex-col gap-3.5 border-t border-hair pt-[18px]">
        <label className="block text-sm font-semibold">
          {t("SEO title · {language}", { language: name(current.lang) })}
          <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={!canEdit} maxLength={300} className={field} />
        </label>
        <label className="block text-sm font-semibold">
          {t("Meta description · {language}", { language: name(current.lang) })}
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} disabled={!canEdit} rows={3} maxLength={600} className={`${field} mt-1.5 h-auto resize-y py-3 leading-normal`} />
        </label>
        {canEdit && (
          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" disabled={busy === "regen"} onClick={regenerate} className={secondaryButton}>
              {busy === "regen" ? t("Writing…") : t("Regenerate")}
            </button>
            <button type="button" disabled={!dirty || busy === "save"} onClick={() => save(title, description)} className={darkButton}>
              {busy === "save" ? t("Saving…") : t("Save changes")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Report({ id, pageKey, data }: { id: string; pageKey: string; data: SeoReport }) {
  const t = useT();
  const name = useLanguageName();
  const fmt = localeOf(t.lang);
  const canEdit = data.role === "owner" || data.role === "admin";
  const [lang, setLang] = useState<LanguageCode>(data.langs[0]?.lang ?? data.sourceLang);
  const current = data.langs.find((l) => l.lang === lang) ?? data.langs[0];
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState({ steps: false, map: false, checks: false });

  const refresh = () => mutate(pageKey);
  async function act(name: string, run: () => Promise<{ error: string; data?: unknown }>, done: (r: unknown) => void) {
    const ask: Record<string, { title: string; text: string; confirmLabel: string; danger?: boolean }> = {
      publish: { title: t("Publish in every language?"), text: t("Every language goes live at the same time."), confirmLabel: t("Publish all languages") },
      fix: { title: t("Fix these for you?"), text: t("We’ll change titles, slugs or links that failed a check. You can review the result afterwards."), confirmLabel: t("Fix it for me") },
      recheck: { title: t("Write the missing languages?"), text: t("This translates the page into the languages that don’t have a version yet. It uses words."), confirmLabel: t("Write them") },
      regen: { title: t("Write a new title and description?"), text: t("This replaces the current ones."), confirmLabel: t("Regenerate"), danger: true },
    };
    if (ask[name] && !(await confirmAction(ask[name]))) return;
    setBusy(name);
    const { error, data: result } = await run();
    setBusy("");
    if (error) return void toast.error(t("That didn’t work"), t(error));
    done(result);
    refresh();
    mutate(`projects/${id}/seo`);
  }

  if (!current) {
    return (
      <section className={card}>
        <EmptyState icon={Languages} title={t("No languages yet")} text={t("This page has no languages yet.")} action={<Link href={`/dashboard/projects/${id}/languages`} className={primaryButton}>{t("Set up languages")}</Link>} />
      </section>
    );
  }

  const published = !!data.page.publishedAt;
  const names = data.langs.map((l) => name(l.lang));
  const fixable = data.issues.some((i) => i.fixable);
  const ready = data.health === "ok" && !published;
  const issueLangs = [...new Set(data.issues.map((i) => name(i.lang)))];

  const banner = published
    ? { tone: "ok", title: t("Published in {languages}.", { languages: list(t, [name(data.sourceLang), ...names]) }), sub: t("Live now. It’s in your sitemap with every version linked.") }
    : data.health === "ok"
      ? { tone: "ok", title: t("Ready to publish in {languages}.", { languages: list(t, names) }), sub: t("All {n} checks passed. Publishing makes every language live at the same time.", { n: data.total }) }
      : data.health === "bad"
        ? { tone: "bad", title: t("Blocked: this one needs your decision."), sub: t("{detail}. Fix it on your site, then report the page again and this report updates.", { detail: (data.issues.find((i) => i.block)?.detail ?? t("A check failed")).replace(/\.$/, "") }) }
        : {
            tone: "warn",
            title: (() => {
              const n = data.issues.length || data.missing.length;
              const where = issueLangs.length ? list(t, issueLangs) : "";
              return where ? (n === 1 ? t("Almost ready: 1 thing to fix in {languages}.", { languages: where }) : t("Almost ready: {n} things to fix in {languages}.", { n, languages: where })) : n === 1 ? t("Almost ready: 1 thing to fix.") : t("Almost ready: {n} things to fix.", { n });
            })(),
            sub: t("{detail}. The other {n} checks passed.", { detail: (data.issues[0]?.detail ?? t("No version yet for {languages}", { languages: list(t, data.missing.map((l) => name(l))) })).replace(/\.$/, ""), n: data.total - data.issues.length }),
          };
  const box = { ok: "border-success/30 bg-success-tint", warn: "border-gold/50 bg-gold-tint", bad: "border-danger/30 bg-danger/10" }[banner.tone as "ok" | "warn" | "bad"];

  const failing = current.checks.filter((c) => !c.pass);
  const shownChecks: SeoCheck[] = open.checks || !failing.length ? current.checks : failing;
  const steps: [string, string, boolean][] = [
    [t("Page reported"), `${data.page.path} · ${new Date(data.page.createdAt).toLocaleTimeString(fmt, { hour: "2-digit", minute: "2-digit" })}`, true],
    [t("Translated"), names.join(", "), !data.issues.some((i) => i.id === "translated") && !data.missing.length],
    [t("Titles & descriptions written"), t("Localized for each market, not word for word"), !data.issues.some((i) => i.id === "title" || i.id === "description")],
    [t("URL slugs checked"), data.langs.length === 1 ? t("1 slug translated") : t("{n} slugs translated", { n: data.langs.length }), !data.issues.some((i) => i.id === "slug")],
    [t("hreflang validated"), t("{n} versions linked", { n: data.map.length }), !data.issues.some((i) => i.id === "hreflang")],
    [t("Canonicals checked"), t("Each version points to itself"), !data.issues.some((i) => i.id === "canonical")],
    [t("Sitemap ready"), published ? t("In sitemap.xml") : t("Added when you publish"), true],
    [t("Translation checks"), t("{passed} of {total} passed", { passed: data.passed, total: data.total }), data.passed === data.total],
    [t("Report ready"), data.issues.length ? t("{n} to look at", { n: data.issues.length }) : t("Everything passed"), !data.issues.length],
  ];

  return (
    <>
      <Link href={`/dashboard/projects/${id}/seo`} className={`${secondaryButton} mb-3.5 inline-flex items-center gap-2`}>
        <ArrowLeft size={16} aria-hidden="true" className="rtl:rotate-180" />
        {t("Back to SEO autopilot")}
      </Link>
      <div className="mb-[18px] flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-1 font-mono text-[13px] font-medium break-all text-muted">
            {data.host}
            {data.page.path}
          </p>
          <h1 className="text-[28px] break-words">{data.page.title}</h1>
          <p className="mt-1.5 text-sm text-muted">
            {t("Reported {date} · checked {time}", { date: new Date(data.page.createdAt).toLocaleDateString(fmt, { day: "numeric", month: "short" }), time: new Date(data.page.updatedAt).toLocaleTimeString(fmt, { hour: "2-digit", minute: "2-digit" }) })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => window.print()} className={secondaryButton}>
            {t("Download PDF")}
          </button>
          <button
            type="button"
            disabled={!ready || !canEdit || busy === "publish"}
            onClick={() => act("publish", () => request("POST", `${pageKey}/publish`), () => toast.success(t("Published"), t("Live in {languages}.", { languages: list(t, names) })))}
            className={published ? `${secondaryButton} !bg-success-tint !text-success` : primaryButton}
          >
            {published ? t("Published") : busy === "publish" ? t("Publishing…") : t("Publish all languages")}
          </button>
        </div>
      </div>

      <div role="status" className={`mb-5 flex flex-wrap items-center gap-3.5 rounded-[14px] border px-[18px] py-4 ${box}`}>
        <span className={`flex size-9 flex-none items-center justify-center rounded-full text-sm font-bold ${banner.tone === "ok" ? "bg-ink text-gold" : banner.tone === "bad" ? "bg-danger text-white" : "bg-gold text-ink"}`}>{banner.tone === "ok" ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : "!"}</span>
        <div className="min-w-[220px] flex-1">
          <b className="block text-base">{banner.title}</b>
          <span className="text-sm text-strong">{banner.sub}</span>
        </div>
        {canEdit && !published && data.missing.length > 0 && (
          <button type="button" disabled={busy === "recheck"} onClick={() => act("recheck", () => request<{ live: string | null }>("POST", `${pageKey}/recheck`), (r) => ((r as { live: string | null }).live ? toast.error(t("Your live site can’t be read"), t("Check that those pages open for visitors, then choose “Check all again”.")) : toast.success(t("Languages written"))))} className={darkButton}>
            {busy === "recheck" ? t("Writing…") : t("Write the missing languages")}
          </button>
        )}
        {canEdit && !published && fixable && (
          <button
            type="button"
            disabled={busy === "fix"}
            onClick={() => act("fix", () => request<{ fixed: number }>("POST", `${pageKey}/fix`), (r) => toast.success(t("Fixed"), (r as { fixed: number }).fixed === 1 ? t("1 thing changed. Check the result below.") : t("{n} things changed. Check the result below.", { n: (r as { fixed: number }).fixed })))}
            className={darkButton}
          >
            {busy === "fix" ? t("Fixing…") : t("Fix it for me")}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <section className="flex min-w-0 flex-col gap-4">
          <div role="tablist" aria-label={t("Language")} className="flex flex-wrap gap-1 border-b border-edge">
            {data.langs.map((l) => (
              <button key={l.lang} type="button" role="tab" aria-selected={l.lang === lang} onClick={() => setLang(l.lang)} className="-mb-px flex items-center gap-2 border-b-2 border-transparent px-3.5 py-2.5 text-sm font-semibold text-muted transition-colors aria-selected:border-ink aria-selected:text-ink">
                <span className={`size-2 rounded-full ${dot[l.status]}`} />
                <LangFlag code={l.lang} size={16} />
                {name(l.lang)}
              </button>
            ))}
          </div>

          <div className="grid items-start gap-4 [grid-template-columns:repeat(auto-fit,minmax(300px,1fr))]">
            <Editor
              key={`${current.lang}:${current.title}:${current.description}`}
              current={current}
              host={data.host}
              canEdit={canEdit}
              busy={busy}
              regenerate={() => act("regen", () => request("POST", `${pageKey}/languages/${lang}/regenerate`), () => toast.success(t("Written again"), t("A fresh {language} title and description.", { language: name(current.lang) })))}
              save={(title, description) => act("save", () => request("PATCH", `${pageKey}/languages/${lang}`, { title, description }), () => toast.success(t("Saved"), t("{language} updated.", { language: name(current.lang) })))}
            />
            <div className={`${card} min-w-0 p-5`}>
              <p className="mb-2 text-xs font-semibold tracking-[0.06em] text-muted uppercase">
                {t("Checks · {passed} of {total} passed", { passed: current.passed, total: current.total })}
              </p>
              <ul>
                {shownChecks.map((c) => (
                  <li key={c.id} className="flex items-start gap-2.5 border-b border-hair py-[7px] last:border-0">
                    <Mark pass={c.pass} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-semibold">{c.label}</p>
                      <p className={`mt-px text-[12.5px] break-words text-muted ${c.mono ? "font-mono" : ""}`}>{c.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {failing.length > 0 && (
                <button type="button" onClick={() => setOpen({ ...open, checks: !open.checks })} className="mt-2 text-[13px] font-semibold text-gold-deep">
                  {open.checks ? t("Hide passed checks") : t("Show {n} passed checks", { n: current.passed })}
                </button>
              )}
            </div>
          </div>

          <Fold title={t("hreflang & canonical map")} summary={t("{n} versions · every one points to the others and to itself", { n: data.map.length - 1 })} open={open.map} onToggle={() => setOpen({ ...open, map: !open.map })}>
            <Paged items={data.map}>{(pageRows) => (
<div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-start text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
                <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th scope="col">hreflang</th>
                    <th scope="col">URL</th>
                    <th scope="col">{t("Canonical")}</th>
                    <th scope="col">{t("Return links")}</th>
                    <th scope="col">{t("Sitemap")}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((m) => (
                    <tr key={m.code} className="border-t border-hair">
                      <td className="font-mono text-[13px] font-semibold">{m.code}</td>
                      <td className="font-mono text-[13px]">{m.url}</td>
                      <td className="text-[13px]">{m.canonical}</td>
                      <td>
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-tint px-2 py-0.5 text-xs font-bold text-success">
                          <Check size={12} strokeWidth={3} aria-hidden="true" />
                          {m.returns}
                        </span>
                      </td>
                      <td className="font-mono text-[13px]">{m.sitemap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
)}</Paged>
          </Fold>
        </section>

        <Fold title={t("What Verbvo did")} summary={`${t("{n} steps", { n: steps.length })} · ${data.issues.length ? t("{n} to look at", { n: data.issues.length }) : t("all done")}`} open={open.steps} onToggle={() => setOpen({ ...open, steps: !open.steps })}>
          <ol className="grid gap-x-5 px-5 pt-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
            {steps.map(([stepTitle, d, pass]) => (
              <li key={stepTitle} className="flex gap-3 pb-3.5">
                <span className={`flex size-6 flex-none items-center justify-center rounded-full text-[11px] font-bold ${pass ? "bg-ink text-gold" : "bg-gold text-ink"}`}>{pass ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : "!"}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{stepTitle}</p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Fold>
      </div>
    </>
  );
}
