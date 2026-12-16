"use client";

import { Paged } from "@/components/app/Pagination";
import { localeOf } from "@/lib/i18n";
import { BadgeCheck, Clock, Globe, Languages, Type } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loadable } from "@/components/app/Loadable";
import { WithFlag } from "@/components/LangFlag";
import { useLanguageName } from "@/components/app/useLanguageName";
import { useT } from "@/components/marketing/LangProvider";
import { EmptyState, Meter, PageHeader, StatusChip } from "@/components/app/ui";
import { card, darkButton, primaryButton, textLink } from "@/components/styles";
import { useApi, useMe } from "@/lib/hooks";
import type { Overview } from "@/lib/types";

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const name = useLanguageName();
  const date = (d: string) => new Date(d).toLocaleDateString(localeOf(t.lang), { day: "numeric", month: "short" });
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
            icon: Type,
            label: t("Words in use"),
            value: t.n(used),
            note: t("of {words} on {plan}", { words: t.n(plan.words), plan: plan.name }),
          },
          {
            icon: Languages,
            label: t("Translated strings"),
            value: t.n(strings),
            note: t("Reused for free from now on"),
          },
          {
            icon: BadgeCheck,
            label: t("Approved"),
            value: share(approved, strings),
            note: t("{n} still to review", { n: t.n(strings - approved) }),
          },
          {
            icon: Globe,
            label: t("Languages"),
            value: String(project.targetLangs.length),
            note: t("Every language is included"),
          },
        ];

        return (
          <>
            <PageHeader
              title={me ? t("Welcome, {name}", { name: me.user.name.split(" ")[0] }) : t("Welcome")}
              text={
                setup
                  ? `${project.name} · ${name(project.sourceLang)} → ${project.targetLangs.map((l) => name(l)).join(", ")}`
                  : project.name
              }
            >
              {setup && (
                <Link
                  href={`/dashboard/projects/${id}/languages`}
                  className={darkButton}
                >
                  {t("Manage languages")}
                </Link>
              )}
            </PageHeader>

            {plan.id === "none" && (
              <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink bg-gold-wash p-6">
                <div>
                  <h2 className="text-lg">{t("Choose a plan for {name}", { name: project.name })}</h2>
                  <p className="mt-1 text-sm text-body">
                    {t("Each website has its own plan. Until you choose one, new text can’t be translated. Anything already live keeps working.")}
                  </p>
                </div>
                <Link
                  href={`/dashboard/settings/billing?project=${id}`}
                  className={primaryButton}
                >
                  {t("Choose a plan")}
                </Link>
              </section>
            )}

            {!setup && (
              <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink bg-gold-wash p-6">
                <div>
                  <h2 className="text-lg">{t("Set up your languages")}</h2>
                  <p className="mt-1 text-sm text-body">
                    {t("Choose your site’s language and what to translate into. It takes about two minutes.")}
                  </p>
                </div>
                <Link
                  href={`/dashboard/projects/${id}/languages`}
                  className={primaryButton}
                >
                  {t("Set up languages")}
                </Link>
              </section>
            )}

            {setup && !strings && (
              <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink bg-gold-wash p-6">
                <div>
                  <h2 className="text-lg">{t("Make your first translation")}</h2>
                  <p className="mt-1 text-sm text-body">
                    {t("Create an API key and send some text. It will show up here to review.")}
                  </p>
                </div>
                <Link
                  href="/dashboard/settings/developers"
                  className={primaryButton}
                >
                  {t("Get your API key")}
                </Link>
              </section>
            )}

            <dl className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {tiles.map((tile) => (
                <div key={tile.label} className={`${card} relative p-5`}>
                  <span aria-hidden="true" className="absolute end-4 top-4 flex size-10 items-center justify-center rounded-xl bg-ink text-gold">
                    <tile.icon size={20} />
                  </span>
                  <dt className="pe-12 text-[13px] font-medium text-muted">
                    {tile.label}
                  </dt>
                  <dd className="mt-2 mb-1 font-display text-3xl font-bold">
                    {tile.value}
                  </dd>
                  <dd className="text-[13px] text-muted">{tile.note}</dd>
                </div>
              ))}
            </dl>

            <div className="grid items-start gap-5">
              <section className={`${card} overflow-hidden`}>
                <div className="flex items-center justify-between gap-3 p-5">
                  <h2 className="text-lg">{t("Languages")}</h2>
                  <Link
                    href={`/dashboard/projects/${id}/translations`}
                    className={`${textLink} text-sm`}
                  >
                    {t("Review translations →")}
                  </Link>
                </div>
                <Paged items={rows}>{(pageRows) => (
<div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] text-start text-sm [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3.5">
                    <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col">{t("Language")}</th>
                        <th scope="col">{t("Strings")}</th>
                        <th scope="col" className="w-[40%]">
                          {t("Approved")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageRows.map((r) => (
                        <tr key={r.lang} className="border-t border-line">
                          <th scope="row" className="font-semibold">
                            <Link
                              href={`/dashboard/projects/${id}/translations?lang=${r.lang}`}
                              className="hover:underline"
                            >
                              <WithFlag code={r.lang}>{name(r.lang)}</WithFlag>
                            </Link>
                          </th>
                          <td>{t.n(r.total)}</td>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                <Meter
                                  label={t("{language} approved", { language: name(r.lang) })}
                                  value={r.approved}
                                  max={r.total || 1}
                                />
                              </div>
                              <span className="w-10 text-end">
                                {share(r.approved, r.total)}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!rows.length && (
                        <tr className="border-t border-line">
                          <td colSpan={3}>
                            <EmptyState
                              icon={Globe}
                              title={t("No languages yet")}
                              text={t("Choose the languages your site should be translated into.")}
                              action={
                                <Link href={`/dashboard/projects/${id}/languages`} className={primaryButton}>
                                  {t("Set up languages")}
                                </Link>
                              }
                            />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
)}</Paged>
              </section>

              <section className={`${card} overflow-hidden`}>
                <div className="flex items-center justify-between gap-3 p-5">
                  <h2 className="text-lg">{t("Recent translations")}</h2>
                  {recent.length > 0 && (
                    <Link href={`/dashboard/projects/${id}/translations/strings`} className={`${textLink} text-sm`}>
                      {t("See all →")}
                    </Link>
                  )}
                </div>
                {!recent.length ? (
                  <EmptyState icon={Clock} title={t("No translations yet")} text={t("Text you translate will show up here to review.")} />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] table-fixed text-sm [&_td]:px-5 [&_td]:py-3.5 [&_td]:align-top [&_th]:px-5 [&_th]:py-3">
                      <colgroup>
                        <col />
                        <col className="w-[18%]" />
                        <col className="w-[16%]" />
                        <col className="w-[12%]" />
                      </colgroup>
                      <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                        <tr>
                          <th scope="col">{t("Translation")}</th>
                          <th scope="col">{t("Language")}</th>
                          <th scope="col">{t("Status")}</th>
                          <th scope="col" className="text-end">
                            {t("Updated")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {recent.map((item) => (
                          <tr key={item.id} className="border-t border-hair transition-colors hover:bg-surface">
                            <td>
                              <p className="line-clamp-2 break-words text-strong" lang={item.lang} dir="auto">
                                {item.text}
                              </p>
                            </td>
                            <td className="whitespace-nowrap">
                              <WithFlag code={item.lang}>{name(item.lang)}</WithFlag>
                            </td>
                            <td>
                              <StatusChip status={item.status} />
                            </td>
                            <td className="text-end whitespace-nowrap text-[13px] text-muted">{date(item.updatedAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          </>
        );
      }}
    </Loadable>
  );
}
