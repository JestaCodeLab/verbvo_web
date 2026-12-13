"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Loadable } from "@/components/app/Loadable";
import { Meter, PageHeader, StatusChip } from "@/components/app/ui";
import { card, darkButton, primaryButton, textLink } from "@/components/styles";
import { useApi, useMe } from "@/lib/hooks";
import { LANGUAGES } from "@/lib/languages";
import type { Overview } from "@/lib/types";

const date = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const overview = useApi<Overview>(`projects/${id}`);
  const { data: me } = useMe();

  return (
    <Loadable swr={overview}>
      {({ project, plan, used, stats, recent }) => {
        const setup = project.languagesSet;
        const rows = project.targetLangs.map((lang) => ({
          lang,
          ...(stats[lang] ?? { total: 0, ai: 0, edited: 0, approved: 0 }),
        }));
        const strings = rows.reduce((sum, r) => sum + r.total, 0);
        const approved = rows.reduce((sum, r) => sum + r.approved, 0);
        const share = (part: number, whole: number) =>
          whole ? `${Math.round((part / whole) * 100)}%` : "—";
        const tiles = [
          {
            label: "Words in use",
            value: used.toLocaleString("en-US"),
            note: `of ${plan.words.toLocaleString("en-US")} on ${plan.name}`,
          },
          {
            label: "Translated strings",
            value: strings.toLocaleString("en-US"),
            note: "Reused for free from now on",
          },
          {
            label: "Approved",
            value: share(approved, strings),
            note: `${(strings - approved).toLocaleString("en-US")} still to review`,
          },
          {
            label: "Languages",
            value: String(project.targetLangs.length),
            note: "Every language is included",
          },
        ];

        return (
          <>
            <PageHeader
              title={`Welcome, ${me?.user.name.split(" ")[0] ?? ""}`.replace(
                /, $/,
                "",
              )}
              text={
                setup
                  ? `${project.name} · ${LANGUAGES[project.sourceLang]} → ${project.targetLangs.map((l) => LANGUAGES[l]).join(", ")}`
                  : project.name
              }
            >
              {setup && (
                <Link
                  href={`/dashboard/projects/${id}/languages`}
                  className={darkButton}
                >
                  Manage languages
                </Link>
              )}
            </PageHeader>

            {plan.id === "none" && (
              <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink bg-gold-wash p-6">
                <div>
                  <h2 className="text-lg">Choose a plan for {project.name}</h2>
                  <p className="mt-1 text-sm text-body">
                    Each website has its own plan. Until you choose one, new
                    text can’t be translated. Anything already live keeps
                    working.
                  </p>
                </div>
                <Link
                  href={`/dashboard/settings/billing?project=${id}`}
                  className={primaryButton}
                >
                  Choose a plan
                </Link>
              </section>
            )}

            {!setup && (
              <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink bg-gold-wash p-6">
                <div>
                  <h2 className="text-lg">Set up your languages</h2>
                  <p className="mt-1 text-sm text-body">
                    Choose your site’s language and what to translate into. It
                    takes about two minutes.
                  </p>
                </div>
                <Link
                  href={`/dashboard/projects/${id}/languages`}
                  className={primaryButton}
                >
                  Set up languages
                </Link>
              </section>
            )}

            {setup && !strings && (
              <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink bg-gold-wash p-6">
                <div>
                  <h2 className="text-lg">Make your first translation</h2>
                  <p className="mt-1 text-sm text-body">
                    Create an API key and send some text. It will show up here
                    to review.
                  </p>
                </div>
                <Link
                  href="/dashboard/settings/developers"
                  className={primaryButton}
                >
                  Get your API key
                </Link>
              </section>
            )}

            <dl className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {tiles.map((t) => (
                <div key={t.label} className={`${card} p-5`}>
                  <dt className="text-[13px] font-medium text-muted">
                    {t.label}
                  </dt>
                  <dd className="mt-2 mb-1 font-display text-3xl font-bold">
                    {t.value}
                  </dd>
                  <dd className="text-[13px] text-muted">{t.note}</dd>
                </div>
              ))}
            </dl>

            <div className="grid items-start gap-5 xl:grid-cols-[2fr_1fr]">
              <section className={`${card} overflow-hidden`}>
                <div className="flex items-center justify-between gap-3 p-5">
                  <h2 className="text-lg">Languages</h2>
                  <Link
                    href={`/dashboard/projects/${id}/translations`}
                    className={`${textLink} text-sm`}
                  >
                    Review translations →
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
                    <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col">Language</th>
                        <th scope="col">Strings</th>
                        <th scope="col" className="w-[40%]">
                          Approved
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.lang} className="border-t border-line">
                          <th scope="row" className="font-semibold">
                            <Link
                              href={`/dashboard/projects/${id}/translations?lang=${r.lang}`}
                              className="hover:underline"
                            >
                              {LANGUAGES[r.lang]}
                            </Link>
                          </th>
                          <td>{r.total.toLocaleString("en-US")}</td>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                <Meter
                                  label={`${LANGUAGES[r.lang]} approved`}
                                  value={r.approved}
                                  max={r.total || 1}
                                />
                              </div>
                              <span className="w-10 text-right">
                                {share(r.approved, r.total)}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!rows.length && (
                        <tr className="border-t border-line">
                          <td colSpan={3} className="text-muted">
                            No languages yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className={`${card} p-5`}>
                <h2 className="mb-3 text-lg">Recent translations</h2>
                {!recent.length && (
                  <p className="text-sm text-muted">Nothing yet.</p>
                )}
                <ul className="flex flex-col gap-3.5">
                  {recent.map((t) => (
                    <li key={t.id} className="text-sm">
                      <p className="mb-1 line-clamp-2" lang={t.lang} dir="auto">
                        {t.text}
                      </p>
                      <p className="flex items-center gap-2 text-[13px] text-muted">
                        <StatusChip status={t.status} />
                        {LANGUAGES[t.lang]} · {date(t.updatedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        );
      }}
    </Loadable>
  );
}
