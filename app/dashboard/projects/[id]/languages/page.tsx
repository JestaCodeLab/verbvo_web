"use client";

import { Paged } from "@/components/app/Pagination";
import { ListChecks } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { WithFlag } from "@/components/LangFlag";
import { useLanguageName } from "@/components/app/useLanguageName";
import { useT } from "@/components/marketing/LangProvider";
import { IconLink } from "@/components/app/IconAction";
import { AddLanguages, RemoveLanguage } from "@/components/app/Languages";
import { LanguageSetup } from "@/components/app/LanguageSetup";
import { Loadable } from "@/components/app/Loadable";
import { Meter, PageHeader } from "@/components/app/ui";
import { SwitcherWidget } from "@/components/app/SwitcherWidget";
import { Loading } from "@/components/Loading";
import { card } from "@/components/styles";
import { useApi } from "@/lib/hooks";
import type { Overview } from "@/lib/types";

const TABS = ["languages", "switcher"] as const;
type Tab = (typeof TABS)[number];

export default function LanguagesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Languages />
    </Suspense>
  );
}

function Languages() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const name = useLanguageName();
  const router = useRouter();
  const query = useSearchParams();
  const tab: Tab = TABS.find((x) => x === query.get("tab")) ?? "languages";
  const overview = useApi<Overview>(`projects/${id}`);

  return (
    <Loadable swr={overview}>
      {({ project, stats, plan }) => {
        if (!project.languagesSet) {
          return (
            <LanguageSetup
              projectId={id}
              siteName={project.name}
              initialSource={project.sourceLang}
              overviewHref={`/dashboard/projects/${id}`}
            />
          );
        }
        const count = project.targetLangs.length;
        const allowance = count === 1 ? t("{n} language", { n: count }) : t("{n} languages", { n: count });
        const tabs: [Tab, string][] = [
          ["languages", t("Languages")],
          ["switcher", t("Switcher widget")],
        ];
        const go = (next: Tab) => router.replace(next === "languages" ? `/dashboard/projects/${id}/languages` : `/dashboard/projects/${id}/languages?tab=${next}`, { scroll: false });

        return (
          <>
            <PageHeader
              title={t("Languages")}
              text={t("Original: {language} · {count}", { language: name(project.sourceLang), count: allowance })}
            />

            <div role="tablist" aria-label={t("Languages")} className="mb-[18px] flex gap-1 border-b border-edge">
              {tabs.map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => go(key)} className="-mb-px border-b-2 border-transparent px-3.5 py-2.5 text-sm font-semibold text-muted transition-colors aria-selected:border-ink aria-selected:text-ink">
                  {label}
                </button>
              ))}
            </div>

            {tab === "switcher" && <SwitcherWidget source={project.sourceLang} targets={project.targetLangs} />}

            {tab === "languages" && (
              <>
                <div className="mb-5">
                  <AddLanguages projectId={id} exclude={[project.sourceLang, ...project.targetLangs]} onDone={() => overview.mutate()} />
                </div>

                <section className={`${card} overflow-hidden`}>
                  <div className="flex items-center justify-between gap-3 border-b border-hair px-5 py-4">
                    <h2 className="text-lg">{t("Your languages")}</h2>
                    <span className="text-[13px] text-muted">{allowance}</span>
                  </div>
                  <Paged items={project.targetLangs}>{(pageRows) => (
<div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] table-fixed text-sm [&_td]:px-5 [&_td]:py-3.5 [&_td]:align-middle [&_th]:px-5 [&_th]:py-3">
                      <colgroup>
                        <col className="w-[26%]" />
                        <col className="w-[12%]" />
                        <col className="w-[14%]" />
                        <col />
                        <col className="w-[120px]" />
                      </colgroup>
                      <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                        <tr>
                          <th scope="col">{t("Language")}</th>
                          <th scope="col">{t("Code")}</th>
                          <th scope="col">{t("Strings")}</th>
                          <th scope="col">{t("Approved")}</th>
                          <th scope="col" className="text-end">
                            {t("Actions")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageRows.map((lang) => {
                          const s = stats[lang] ?? { total: 0, approved: 0 };
                          const pct = s.total ? Math.round((s.approved / s.total) * 100) : 0;
                          return (
                            <tr key={lang} className="border-t border-hair transition-colors hover:bg-surface">
                              <td className="font-semibold">
                                <WithFlag code={lang}>{name(lang)}</WithFlag>
                              </td>
                              <td>
                                <code className="rounded-md bg-surface px-2 py-1 font-mono text-[12.5px]">{lang}</code>
                              </td>
                              <td className="text-strong tabular-nums">{t.n(s.total)}</td>
                              <td>
                                <div className="flex items-center gap-3">
                                  <div className="flex-1">
                                    <Meter label={t("{language} approved", { language: name(lang) })} value={s.approved} max={s.total || 1} />
                                  </div>
                                  <span className="w-10 text-end text-[13px] font-semibold tabular-nums text-strong">{pct}%</span>
                                </div>
                              </td>
                              <td>
                                <div className="flex items-center justify-end gap-1">
                                  <IconLink label={t("Review {language}", { language: name(lang) })} href={`/dashboard/projects/${id}/translations/strings?lang=${lang}`} icon={<ListChecks size={16} aria-hidden="true" />} />
                                  {count > 1 && <RemoveLanguage projectId={id} lang={lang} deletes={plan.id !== "free" && plan.id !== "none"} onDone={() => overview.mutate()} />}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
)}</Paged>
                </section>
              </>
            )}
          </>
        );
      }}
    </Loadable>
  );
}
