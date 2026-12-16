"use client";

import { Check, FileText, Search } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { LanguagesFirst } from "@/components/app/Locked";
import { Loadable } from "@/components/app/Loadable";
import { WithFlag } from "@/components/LangFlag";
import { useLanguageName } from "@/components/app/useLanguageName";
import { EmptyState, PageHeader, StatusChip } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import { Loading } from "@/components/Loading";
import { card, secondaryButton } from "@/components/styles";
import { request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import type { LanguageCode } from "@/lib/languages";
import { confirmAction, toast } from "@/lib/toast";
import type { Overview, TranslationList, TranslationRow } from "@/lib/types";

const tabs = (t: T) => [
  ["all", t("All")],
  ["ai", t("AI")],
  ["edited", t("Edited")],
  ["approved", t("Approved")],
] as const;

const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted";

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
  const header = (
    <>
      <p className="mb-2.5 text-[13px] text-muted">
        <Link href={`/dashboard/projects/${id}/translations`} className="font-semibold text-gold-deep hover:underline">
          {t("Translations")}
        </Link>{" "}
        › {t("All strings")}
      </p>
      <PageHeader title={t("All strings")} text={t("Search, review, edit and approve every string, whichever page it came from.")} />
    </>
  );

  return (
    <Loadable swr={overview}>
      {({ project }) =>
        project.languagesSet ? (
          <>
            {header}
            <Editor id={id} sourceLang={project.sourceLang} languages={project.targetLangs} />
          </>
        ) : (
          <>
            {header}
            <LanguagesFirst href={`/dashboard/projects/${id}/languages`} what={t("Translations are listed by language, so you need at least one language to review.")} />
          </>
        )
      }
    </Loadable>
  );
}

function Editor({ id, sourceLang, languages }: { id: string; sourceLang: LanguageCode; languages: LanguageCode[] }) {
  const t = useT();
  const name = useLanguageName();
  const TABS = tabs(t);
  const router = useRouter();
  const query = useSearchParams();
  const lang = languages.find((l) => l === query.get("lang")) ?? languages[0];
  const status = TABS.find(([key]) => key === query.get("status"))?.[0] ?? "all";
  const q = (query.get("q") ?? "").slice(0, 100);
  const page = Math.max(1, Math.floor(Number(query.get("page"))) || 1);
  const selectedId = query.get("s");

  const params = new URLSearchParams({ lang, ...(status !== "all" && { status }), ...(q && { q }), page: String(page) });
  const list = useApi<TranslationList>(`projects/${id}/translations?${params}`, { keepPreviousData: true });

  /** This page's address with some settings changed. */
  const href = (change: Record<string, string>) => {
    const next: Record<string, string> = { lang, status, q, page: String(page), ...change };
    const search = new URLSearchParams(Object.entries(next).filter(([k, v]) => v && !(k === "status" && v === "all") && !(k === "page" && v === "1")));
    return `/dashboard/projects/${id}/translations/strings?${search}`;
  };
  const reset = { page: "1", s: "" };

  return (
    <>
      <nav aria-label={t("Language")} className="mb-4 flex flex-wrap gap-2">
        {languages.map((l) => (
          <Link key={l} href={href({ lang: l, ...reset })} aria-current={l === lang ? "page" : undefined} className="rounded-full border border-line-strong bg-card px-4 py-2 text-sm font-medium aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white">
            <WithFlag code={l}>{name(l)}</WithFlag>
          </Link>
        ))}
      </nav>

      <Loadable swr={list}>
        {({ rows, total, counts, perPage }) => {
          const selected = rows.find((row) => row.id === selectedId) ?? rows[0];
          return (
            <div className="grid items-start gap-5 xl:grid-cols-[3fr_2fr]">
              <section className={`${card} min-w-0 overflow-hidden`}>
                <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
                  <nav aria-label={t("Status")} className="flex gap-1 rounded-[10px] bg-surface p-1">
                    {TABS.map(([key, tabName]) => (
                      <Link key={key} href={href({ status: key, ...reset })} aria-current={key === status ? "page" : undefined} className="rounded-[7px] px-3 py-1.5 text-[13px] font-semibold text-strong aria-[current=page]:bg-card aria-[current=page]:text-ink aria-[current=page]:shadow-sm">
                        {tabName} <span className="font-medium text-muted">{key === "all" ? counts.total : counts[key]}</span>
                      </Link>
                    ))}
                  </nav>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      router.replace(href({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim(), ...reset }));
                    }}
                    className="ms-auto flex min-w-52 items-center gap-2 rounded-lg border border-line-strong px-3 focus-within:outline-2 focus-within:outline-gold-deep"
                  >
                    <Search size={16} aria-hidden="true" className="text-muted" />
                    <input name="q" type="search" key={q} defaultValue={q} aria-label={t("Search strings")} placeholder={t("Search text")} className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none" />
                  </form>
                </div>

                {!rows.length &&
                  (q || status !== "all" ? (
                    <EmptyState icon={Search} title={t("No strings match")} text={t("Try a different word, or show every status.")} action={<Link href={href({ q: "", status: "all", ...reset })} className={secondaryButton}>{t("Clear filters")}</Link>} />
                  ) : (
                    <EmptyState icon={FileText} title={t("No strings yet")} text={t("Text appears once your site or app asks for a {language} translation.", { language: name(lang) })} action={<Link href="/dashboard/settings/developers" className={secondaryButton}>{t("Get your API key")}</Link>} />
                  ))}

                {rows.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] table-fixed text-sm [&_td]:px-4 [&_td]:py-3.5 [&_td]:align-top [&_th]:px-4 [&_th]:py-3">
                      <colgroup>
                        <col className="w-[40%]" />
                        <col className="w-[40%]" />
                        <col />
                      </colgroup>
                      <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                        <tr>
                          <th scope="col">{name(sourceLang)}</th>
                          <th scope="col">{name(lang)}</th>
                          <th scope="col">{t("Status")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row) => (
                          <tr key={row.id} className="border-t border-hair transition-colors hover:bg-paper aria-[current=true]:bg-gold-wash aria-[current=true]:shadow-[inset_3px_0_0_var(--color-gold)]" aria-current={row === selected ? "true" : undefined}>
                            <td className="leading-snug">
                              <Link href={href({ s: row.id })} scroll={false} className="line-clamp-3 break-words text-strong">
                                {row.source}
                              </Link>
                            </td>
                            <td className="leading-snug">
                              <Link href={href({ s: row.id })} scroll={false} className="line-clamp-3 break-words" lang={lang} dir="auto">
                                {row.text}
                              </Link>
                            </td>
                            <td>
                              <StatusChip status={row.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {total > perPage && (
                  <div className="flex justify-between border-t border-line px-4 py-3 text-sm">
                    {page > 1 ? <Link href={href({ page: String(page - 1), s: "" })}>{t("← Previous")}</Link> : <span />}
                    <span className="text-muted">
                      {t("Page {page} of {total}", { page, total: Math.ceil(total / perPage) })}
                    </span>
                    {page * perPage < total ? <Link href={href({ page: String(page + 1), s: "" })}>{t("Next →")}</Link> : <span />}
                  </div>
                )}
              </section>

              {selected && <EditPanel key={`${selected.id}-${selected.updatedAt}`} projectId={id} row={selected} lang={lang} sourceLang={sourceLang} onSaved={() => list.mutate()} />}
            </div>
          );
        }}
      </Loadable>
    </>
  );
}

function EditPanel({ projectId, row, lang, sourceLang, onSaved }: { projectId: string; row: TranslationRow; lang: LanguageCode; sourceLang: LanguageCode; onSaved: () => void }) {
  const t = useT();
  const name = useLanguageName();
  const [text, setText] = useState(row.text);
  const [pending, setPending] = useState<"" | "save" | "approve">("");

  async function save(intent: "save" | "approve") {
    if (intent === "approve" && !(await confirmAction({ title: t("Approve this translation?"), text: t("It goes live for your visitors."), confirmLabel: t("Approve") }))) return;
    setPending(intent);
    const { error: problem } = await request("PATCH", `projects/${projectId}/translations/${row.id}`, { text, intent });
    setPending("");
    if (problem) return void toast.error(t("Couldn’t save the translation"), t(problem));
    toast.success(intent === "approve" ? t("Translation approved") : t("Draft saved"));
    onSaved();
  }

  return (
    <aside id="editor" className={`${card} min-w-0 scroll-mt-4 p-5 xl:sticky xl:top-4`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg">{t("Edit translation")}</h2>
        <StatusChip status={row.status} />
      </div>
      <p className={label}>{t("Original · {language}", { language: name(sourceLang) })}</p>
      <p className="mb-4 rounded-[10px] border border-line bg-paper px-3.5 py-3 leading-relaxed break-words whitespace-pre-wrap">{row.source}</p>
      <label htmlFor="text" className={label}>
        {t("Translation · {language}", { language: name(lang) })}
      </label>
      <textarea id="text" value={text} onChange={(e) => setText(e.target.value)} rows={5} lang={lang} dir="auto" className="w-full resize-y rounded-[10px] border-2 border-ink px-3.5 py-3 leading-relaxed" />
      <div className="mt-4 flex gap-2.5">
        <button type="button" disabled={!!pending || !text.trim()} onClick={() => save("approve")} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-success text-sm font-semibold text-white disabled:opacity-60">
          <Check size={16} aria-hidden="true" />
          {pending === "approve" ? t("Approving…") : t("Approve")}
        </button>
        <button type="button" disabled={!!pending || !text.trim()} onClick={() => save("save")} className={secondaryButton}>
          {pending === "save" ? t("Saving…") : t("Save draft")}
        </button>
      </div>
    </aside>
  );
}
