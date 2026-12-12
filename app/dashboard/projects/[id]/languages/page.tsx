"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AddLanguages, RemoveLanguage } from "@/components/app/Languages";
import { LanguageSetup } from "@/components/app/LanguageSetup";
import { Loadable } from "@/components/app/Loadable";
import { Meter, PageHeader } from "@/components/app/ui";
import { card, textLink } from "@/components/styles";
import { useApi } from "@/lib/hooks";
import { LANGUAGES } from "@/lib/languages";
import { plural } from "@/lib/plans";
import type { Overview } from "@/lib/types";

export default function LanguagesPage() {
  const { id } = useParams<{ id: string }>();
  const overview = useApi<Overview>(`projects/${id}`);

  return (
    <Loadable swr={overview}>
      {({ project, plan, stats }) => {
        const limit = plan.languages ?? Infinity;
        if (!project.languagesSet) {
          return (
            <LanguageSetup
              projectId={id}
              siteName={project.name}
              planName={plan.name}
              limit={limit}
              initialSource={project.sourceLang}
              overviewHref={`/dashboard/projects/${id}`}
            />
          );
        }
        const count = project.targetLangs.length;
        const allowance =
          limit === Infinity
            ? plural(count, "language")
            : `${count} of ${plural(limit, "language")} used on ${plan.name}`;

        return (
          <>
            <PageHeader
              title="Languages"
              text={`Original: ${LANGUAGES[project.sourceLang]} · ${allowance}`}
            />

            <section className={`${card} mb-5 overflow-x-auto`}>
              <table className="w-full min-w-[560px] text-left text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
                <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th scope="col">Language</th>
                    <th scope="col">Code</th>
                    <th scope="col">Strings</th>
                    <th scope="col" className="w-[28%]">
                      Approved
                    </th>
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {project.targetLangs.map((lang) => {
                    const s = stats[lang] ?? { total: 0, approved: 0 };
                    return (
                      <tr key={lang} className="border-t border-line">
                        <th scope="row" className="font-semibold">
                          {LANGUAGES[lang]}
                        </th>
                        <td>
                          <code className="font-mono text-[13px]">{lang}</code>
                        </td>
                        <td>{s.total.toLocaleString("en-US")}</td>
                        <td>
                          <Meter
                            label={`${LANGUAGES[lang]} approved`}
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
                              Review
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
              room={limit - count}
              planName={plan.name}
              limit={limit}
              onDone={() => overview.mutate()}
            />
          </>
        );
      }}
    </Loadable>
  );
}
