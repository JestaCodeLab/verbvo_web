"use client";

import { Globe } from "lucide-react";
import Link from "next/link";
import { ApiKeys } from "@/components/ApiKeys";
import { CodeTabs } from "@/components/CodeTabs";
import { Loadable } from "@/components/app/Loadable";
import { EmptyState } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
import { primaryButton, textLink } from "@/components/styles";
import { API_URL } from "@/lib/api-client";
import { codeSamples } from "@/lib/code-samples";
import { useApi } from "@/lib/hooks";
import type { KeyList } from "@/lib/types";

export default function DevelopersPage() {
  const t = useT();
  const list = useApi<KeyList>("keys");
  const downloads = [
    { icon: "WP", title: t("WordPress plugin"), text: t("For WordPress 6.0+ and WooCommerce. Paste your key after installing."), ready: false, action: t("Not released yet") },
    { icon: "</>", title: t("Script tag"), text: t("Any website or CMS. One line before the closing head tag."), ready: false, action: t("Not released yet") },
    { icon: "{ }", title: "JavaScript SDK", text: t("Server-side JavaScript and Node. Translate strings in one call."), ready: false, action: t("Not published to npm yet") },
    { icon: "API", title: t("REST API"), text: t("Any language, any backend. POST text, get translations back."), ready: true, action: t("API reference →"), href: "/developers#api" },
  ];

  return (
    <Loadable swr={list}>
      {({ projects }) => (
        <div className="flex flex-col gap-5">
          <section>
            <h2 className="text-xl">{t("Downloads")}</h2>
            <p className="mt-1.5 mb-4 text-sm text-muted">{t("Everything you need to connect your site. Pair each with an API key below. The REST API works today; the rest are on their way.")}</p>
            <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              {downloads.map((d) => (
                <div key={d.title} className="flex flex-col gap-2.5 rounded-[14px] border border-line bg-card p-[18px]">
                  <span className="flex items-center justify-between">
                    <span className="flex size-9 items-center justify-center rounded-[10px] bg-gold-tint font-mono text-xs font-bold">{d.icon}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${d.ready ? "bg-success-tint text-success" : "bg-surface text-muted"}`}>{d.ready ? t("Available") : t("Coming soon")}</span>
                  </span>
                  <b className="text-[15px]">{d.title}</b>
                  <span className="text-[13px] leading-snug text-body">{d.text}</span>
                  {d.href ? (
                    <Link href={d.href} className={`${textLink} mt-auto text-[13px]`}>
                      {d.action}
                    </Link>
                  ) : (
                    <span className="mt-auto text-[13px] font-semibold text-muted">{d.action}</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {!projects.length && (
            <EmptyState
              icon={Globe}
              title={t("No websites yet")}
              text={t("API keys belong to a website. Add your first one to get started.")}
              action={
                <Link href="/welcome" className={primaryButton}>
                  {t("Add your website")}
                </Link>
              }
            />
          )}
          {projects.map((p) => (
            <ApiKeys key={p.id} projectId={p.id} projectName={p.name} keys={p.keys} onChange={() => list.mutate()} />
          ))}

          {projects.length > 0 && (
            <section>
              <h2 className="mb-1 text-lg">{t("Try it")}</h2>
              <p className="mb-3 text-sm text-muted">
                {t("Put one of your keys in place of YOUR_API_KEY.")}{" "}
                <Link href="/developers#api" className={textLink}>
                  {t("API reference →")}
                </Link>
              </p>
              <CodeTabs tabs={codeSamples(API_URL, projects.find((p) => p.targetLangs.length)?.targetLangs[0] ?? "fr")} />
            </section>
          )}
        </div>
      )}
    </Loadable>
  );
}
