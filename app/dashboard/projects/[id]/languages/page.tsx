"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { WithFlag } from "@/components/LangFlag";
import { useLanguageName } from "@/components/app/useLanguageName";
import { useT } from "@/components/marketing/LangProvider";
import { AddLanguages, RemoveLanguage } from "@/components/app/Languages";
import { LanguageSetup } from "@/components/app/LanguageSetup";
import { Loadable } from "@/components/app/Loadable";
import { Meter, PageHeader } from "@/components/app/ui";
import { card, textLink } from "@/components/styles";
import { useApi } from "@/lib/hooks";
import type { Overview } from "@/lib/types";

export default function LanguagesPage() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const name = useLanguageName();
  const overview = useApi<Overview>(`projects/${id}`);

  return (
    <Loadable swr={overview}>
      {({ project, stats }) => {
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

        return (
          <>
            <PageHeader
              title={t("Languages")}
              text={t("Original: {language} · {count}", { language: name(project.sourceLang), count: allowance })}
            />

            <section className={`${card} mb-5 overflow-x-auto`}>
              <table className="w-full min-w-[560px] text-start text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
                <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th scope="col">{t("Language")}</th>
                    <th scope="col">{t("Code")}</th>
                    <th scope="col">{t("Strings")}</th>
                    <th scope="col" className="w-[28%]">
                      {t("Approved")}
                    </th>
                    <th scope="col">
                      <span className="sr-only">{t("Actions")}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {project.targetLangs.map((lang) => {
                    const s = stats[lang] ?? { total: 0, approved: 0 };
                    return (
                      <tr key={lang} className="border-t border-line">
                        <th scope="row" className="font-semibold">
                          <WithFlag code={lang}>{name(lang)}</WithFlag>
                        </th>
                        <td>
                          <code className="font-mono text-[13px]">{lang}</code>
                        </td>
                        <td>{t.n(s.total)}</td>
                        <td>
                          <Meter
                            label={t("{language} approved", { language: name(lang) })}
                            value={s.approved}
                            max={s.total || 1}
                          />
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-3">
                            <Link
                              href={`/dashboard/projects/${id}/translations?lang=${lang}`}
                              className={textLink}
                            >
                              {t("Review")}
                            </Link>
                            {count > 1 && (
                              <RemoveLanguage
                                projectId={id}
                                lang={lang}
                                onDone={() => overview.mutate()}
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            <AddLanguages
              projectId={id}
              exclude={[project.sourceLang, ...project.targetLangs]}
              onDone={() => overview.mutate()}
            />
          </>
        );
      }}
    </Loadable>
  );
}
