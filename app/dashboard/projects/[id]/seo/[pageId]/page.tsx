"use client";

import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { mutate } from "swr";
import { Loadable } from "@/components/app/Loadable";
import { card, darkButton, field, primaryButton, secondaryButton } from "@/components/styles";
import { request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { toast } from "@/lib/toast";
import type { SeoCheck, SeoReport } from "@/lib/types";

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;
const dot = { ok: "bg-success", warn: "bg-gold", bad: "bg-danger" };

const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] ?? ""));

function Mark({ pass, size = 20 }: { pass: boolean; size?: number }) {
  return (
    <span style={{ width: size, height: size }} className={`flex flex-none items-center justify-center rounded-full text-[11px] font-bold ${pass ? "bg-success-tint text-success" : "bg-gold text-ink"}`}>
      {pass ? <Check size={size * 0.6} strokeWidth={3} aria-hidden="true" /> : "!"}
    </span>
  );
}

/** A heading that opens and closes the section under it. */
function Fold({ title, summary, open, onToggle, children }: { title: string; summary: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <section className={`${card} overflow-hidden`}>
      <h2>
        <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-11 w-full items-center gap-3 px-5 py-4 text-left">
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[17px] font-bold tracking-tight">{title}</span>
            <span className="mt-0.5 block font-sans text-[13px] font-normal tracking-normal text-muted">{summary}</span>
          </span>
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-gold-deep">
            {open ? "Hide" : "Show"}
            <ChevronDown size={16} aria-hidden="true" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
      </h2>
      {open && <div className="border-t border-[#eeeee8]">{children}</div>}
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
  const [title, setTitle] = useState(current.title);
  const [description, setDescription] = useState(current.description);
  const tLen = title.length;
  const dLen = description.length;
  const dirty = title !== current.title || description !== current.description;
  return (
    <div className={`${card} min-w-0 p-5`}>
      <p className="mb-2 text-xs font-semibold tracking-[0.06em] text-muted uppercase">Search preview · generated</p>
      <div className="rounded-xl border border-[#eeeee8] p-4">
        <div className="text-[13px] break-all text-success">
          {host} › {current.path.split("/").filter(Boolean).join(" › ")}
        </div>
        <div className="my-1 text-[19px] leading-snug break-words text-[#1a3fb0]">{title || "Untitled"}</div>
        <div className="text-sm leading-normal break-words text-body">{description}</div>
      </div>
      <div className="mt-3.5 grid grid-cols-2 gap-3">
        {[
          ["Title", tLen, TITLE_MAX],
          ["Description", dLen, DESCRIPTION_MAX],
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
              <div className="h-1.5 rounded-sm bg-[#eeeee8]">
                <div className={`h-1.5 rounded-sm transition-[width] duration-300 ${bad ? "bg-danger" : "bg-success"}`} style={{ width: `${Math.min(100, ((len as number) / (max as number)) * 100)}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-[18px] flex flex-col gap-3.5 border-t border-[#eeeee8] pt-[18px]">
        <label className="block text-sm font-semibold">
          SEO title · {current.name}
          <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={!canEdit} maxLength={300} className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Meta description · {current.name}
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} disabled={!canEdit} rows={3} maxLength={600} className={`${field} mt-1.5 h-auto resize-y py-3 leading-normal`} />
        </label>
        {canEdit && (
          <div className="flex flex-wrap justify-end gap-2.5">
            <button type="button" disabled={busy === "regen"} onClick={regenerate} className={secondaryButton}>
              {busy === "regen" ? "Writing…" : "Regenerate"}
            </button>
            <button type="button" disabled={!dirty || busy === "save"} onClick={() => save(title, description)} className={darkButton}>
              {busy === "save" ? "Saving…" : "Save changes"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Report({ id, pageKey, data }: { id: string; pageKey: string; data: SeoReport }) {
  const canEdit = data.role === "owner" || data.role === "admin";
  const [lang, setLang] = useState<LanguageCode>(data.langs[0]?.lang ?? data.sourceLang);
  const current = data.langs.find((l) => l.lang === lang) ?? data.langs[0];
  const [busy, setBusy] = useState("");
  const [open, setOpen] = useState({ steps: false, map: false, checks: false });

  const refresh = () => mutate(pageKey);
  async function act(name: string, run: () => Promise<{ error: string; data?: unknown }>, done: (r: unknown) => void) {
    setBusy(name);
    const { error, data: result } = await run();
    setBusy("");
    if (error) return void toast.error("That didn’t work", error);
    done(result);
    refresh();
    mutate(`projects/${id}/seo`);
  }

  if (!current) {
    return (
      <p role="status" className={`${card} p-8 text-center text-sm text-body`}>
        This page has no languages yet.
      </p>
    );
  }

  const published = !!data.page.publishedAt;
  const names = data.langs.map((l) => l.name);
  const fixable = data.issues.some((i) => i.fixable);
  const ready = data.health === "ok" && !published;
  const issueLangs = [...new Set(data.issues.map((i) => LANGUAGES[i.lang]))];

  const banner = published
    ? { tone: "ok", title: `Published in ${list([LANGUAGES[data.sourceLang], ...names])}.`, sub: "Live now. It’s in your sitemap with every version linked." }
    : data.health === "ok"
      ? { tone: "ok", title: `Ready to publish in ${list(names)}.`, sub: `All ${data.total} checks passed. Publishing makes every language live at the same time.` }
      : data.health === "bad"
        ? { tone: "bad", title: "Blocked: this one needs your decision.", sub: `${(data.issues.find((i) => i.block)?.detail ?? "A check failed").replace(/\.$/, "")}. Fix it on your site, then report the page again and this report updates.` }
        : { tone: "warn", title: `Almost ready: ${data.issues.length || data.missing.length} thing${(data.issues.length || data.missing.length) === 1 ? "" : "s"} to fix${issueLangs.length ? ` in ${list(issueLangs)}` : ""}.`, sub: `${(data.issues[0]?.detail ?? `No version yet for ${list(data.missing.map((l) => LANGUAGES[l]))}`).replace(/\.$/, "")}. The other ${data.total - data.issues.length} checks passed.` };
  const box = { ok: "border-[#bfe5cf] bg-success-tint", warn: "border-[#f2df9b] bg-gold-tint", bad: "border-[#f3c7c1] bg-[#fdecea]" }[banner.tone as "ok" | "warn" | "bad"];

  const failing = current.checks.filter((c) => !c.pass);
  const shownChecks: SeoCheck[] = open.checks || !failing.length ? current.checks : failing;
  const steps: [string, string, boolean][] = [
    ["Page reported", `${data.page.path} · ${new Date(data.page.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`, true],
    ["Translated", names.join(", "), !data.issues.some((i) => i.id === "translated") && !data.missing.length],
    ["Titles & descriptions written", "Localized for each market, not word for word", !data.issues.some((i) => i.id === "title" || i.id === "description")],
    ["URL slugs checked", `${data.langs.length} slug${data.langs.length === 1 ? "" : "s"} translated`, !data.issues.some((i) => i.id === "slug")],
    ["hreflang validated", `${data.map.length} versions linked`, !data.issues.some((i) => i.id === "hreflang")],
    ["Canonicals checked", "Each version points to itself", !data.issues.some((i) => i.id === "canonical")],
    ["Sitemap ready", published ? "In sitemap.xml" : "Added when you publish", true],
    ["Translation checks", `${data.passed} of ${data.total} passed`, data.passed === data.total],
    ["Report ready", data.issues.length ? `${data.issues.length} to look at` : "Everything passed", !data.issues.length],
  ];

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-2.5 text-[13px] text-muted">
        <Link href={`/dashboard/projects/${id}/seo`} className="font-semibold text-gold-deep hover:underline">
          SEO autopilot
        </Link>{" "}
        › Ready-to-publish report
      </nav>
      <div className="mb-[18px] flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-1 font-mono text-[13px] font-medium break-all text-muted">
            {data.host}
            {data.page.path}
          </p>
          <h1 className="text-[28px] break-words">{data.page.title}</h1>
          <p className="mt-1.5 text-sm text-muted">
            Reported {new Date(data.page.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · checked{" "}
            {new Date(data.page.updatedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => window.print()} className={secondaryButton}>
            Download PDF
          </button>
          <button
            type="button"
            disabled={!ready || !canEdit || busy === "publish"}
            onClick={() => act("publish", () => request("POST", `${pageKey}/publish`), () => toast.success("Published", `Live in ${list(names)}.`))}
            className={published ? `${secondaryButton} !bg-success-tint !text-success` : primaryButton}
          >
            {published ? "Published" : busy === "publish" ? "Publishing…" : "Publish all languages"}
          </button>
        </div>
      </div>

      <div role="status" className={`mb-5 flex flex-wrap items-center gap-3.5 rounded-[14px] border px-[18px] py-4 ${box}`}>
        <span className={`flex size-9 flex-none items-center justify-center rounded-full text-sm font-bold ${banner.tone === "ok" ? "bg-ink text-gold" : banner.tone === "bad" ? "bg-danger text-white" : "bg-gold text-ink"}`}>{banner.tone === "ok" ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : "!"}</span>
        <div className="min-w-[220px] flex-1">
          <b className="block text-base">{banner.title}</b>
          <span className="text-sm text-[#3a3f47]">{banner.sub}</span>
        </div>
        {canEdit && !published && data.missing.length > 0 && (
          <button type="button" disabled={busy === "recheck"} onClick={() => act("recheck", () => request("POST", `${pageKey}/recheck`), () => toast.success("Languages written"))} className={darkButton}>
            {busy === "recheck" ? "Writing…" : "Write the missing languages"}
          </button>
        )}
        {canEdit && !published && fixable && (
          <button
            type="button"
            disabled={busy === "fix"}
            onClick={() => act("fix", () => request<{ fixed: number }>("POST", `${pageKey}/fix`), (r) => toast.success("Fixed", `${(r as { fixed: number }).fixed} thing${(r as { fixed: number }).fixed === 1 ? "" : "s"} changed. Check the result below.`))}
            className={darkButton}
          >
            {busy === "fix" ? "Fixing…" : "Fix it for me"}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <section className="flex min-w-0 flex-col gap-4">
          <div role="tablist" aria-label="Language" className="flex flex-wrap gap-1 border-b border-[#e2e2db]">
            {data.langs.map((l) => (
              <button key={l.lang} type="button" role="tab" aria-selected={l.lang === lang} onClick={() => setLang(l.lang)} className="-mb-px flex items-center gap-2 border-b-2 border-transparent px-3.5 py-2.5 text-sm font-semibold text-muted transition-colors aria-selected:border-ink aria-selected:text-ink">
                <span className={`size-2 rounded-full ${dot[l.status]}`} />
                {l.name}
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
              regenerate={() => act("regen", () => request("POST", `${pageKey}/languages/${lang}/regenerate`), () => toast.success("Written again", `A fresh ${current.name} title and description.`))}
              save={(t, d) => act("save", () => request("PATCH", `${pageKey}/languages/${lang}`, { title: t, description: d }), () => toast.success("Saved", `${current.name} updated.`))}
            />
            <div className={`${card} min-w-0 p-5`}>
              <p className="mb-2 text-xs font-semibold tracking-[0.06em] text-muted uppercase">
                Checks · {current.passed} of {current.total} passed
              </p>
              <ul>
                {shownChecks.map((c) => (
                  <li key={c.id} className="flex items-start gap-2.5 border-b border-[#f3f3ee] py-[7px] last:border-0">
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
                  {open.checks ? "Hide passed checks" : `Show ${current.passed} passed checks`}
                </button>
              )}
            </div>
          </div>

          <Fold title="hreflang & canonical map" summary={`${data.map.length - 1} versions · every one points to the others and to itself`} open={open.map} onToggle={() => setOpen({ ...open, map: !open.map })}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
                <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th scope="col">hreflang</th>
                    <th scope="col">URL</th>
                    <th scope="col">Canonical</th>
                    <th scope="col">Return links</th>
                    <th scope="col">Sitemap</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map.map((m) => (
                    <tr key={m.code} className="border-t border-[#eeeee8]">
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
          </Fold>
        </section>

        <Fold title="What Verbvo did" summary={`${steps.length} steps · ${data.issues.length ? `${data.issues.length} to look at` : "all done"}`} open={open.steps} onToggle={() => setOpen({ ...open, steps: !open.steps })}>
          <ol className="grid gap-x-5 px-5 pt-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
            {steps.map(([t, d, pass]) => (
              <li key={t} className="flex gap-3 pb-3.5">
                <span className={`flex size-6 flex-none items-center justify-center rounded-full text-[11px] font-bold ${pass ? "bg-ink text-gold" : "bg-gold text-ink"}`}>{pass ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : "!"}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{t}</p>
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
