"use client";

import { Globe } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiKeys } from "@/components/ApiKeys";
import { pluginActive, ScriptTag } from "@/components/app/ScriptTag";
import { CodeTabs } from "@/components/CodeTabs";
import { Loadable } from "@/components/app/Loadable";
import { EmptyState } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
import { primaryButton, textLink } from "@/components/styles";
import { API_URL, request } from "@/lib/api-client";
import { codeSamples } from "@/lib/code-samples";
import { useApi } from "@/lib/hooks";
import { toast } from "@/lib/toast";
import type { KeyList, PluginInfo } from "@/lib/types";

export default function DevelopersPage() {
  const t = useT();
  const list = useApi<KeyList>("keys");
  const plugin = useApi<PluginInfo>("plugin");
  const known = list.data?.projects ?? [];
  // A website uses the plugin or the script, not both: the card steps aside once the plugin is in use.
  const scriptOpen = known.filter((p) => !pluginActive(p.connections));
  const [starting, setStarting] = useState(false);
  const release = plugin.data?.available ? plugin.data : null;
  // The SDK's newest version, from npm. If npm can't be reached the card just leaves the number out.
  const [sdkVersion, setSdkVersion] = useState("");
  useEffect(() => {
    fetch("https://registry.npmjs.org/@verbvo/sdk/latest")
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { version?: string } | null) => j?.version && setSdkVersion(j.version))
      .catch(() => {});
  }, []);
  async function copySdk() {
    try {
      await navigator.clipboard.writeText("npm install @verbvo/sdk");
      toast.success(t("Install command copied"), t("Run it in your project’s folder."));
    } catch {
      toast.error(t("Couldn’t copy"), t("Select the command and copy it by hand."));
    }
  }

  /** Checks the session first, which renews an expired one, because the download is a plain page load. */
  async function downloadPlugin() {
    setStarting(true);
    const { error } = await request("GET", "plugin");
    setStarting(false);
    if (error) return void toast.error(t("Couldn’t start the download"), t(error));
    // The file comes from the API, not a page of this site.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`${API_URL}/v1/plugin/download`);
  }
  const downloads = [
    {
      icon: "WP",
      title: t("WordPress plugin"),
      text: release ? t("Upload it in WordPress under Plugins → Add New. Then paste your API key.") : t("For WordPress and WooCommerce. Paste your key after installing."),
      ready: !!release,
      action: release ? t("Download v{version}", { version: release.version }) : t("Not released yet"),
      onClick: release ? downloadPlugin : undefined,
      meta: release ? `${(release.size / 1024).toFixed(0)} KB` : undefined,
    },
    { icon: "</>", title: t("Script tag"), text: t("Any website or CMS. One line before the closing head tag."), ready: scriptOpen.length > 0, action: scriptOpen.length ? t("Get the snippet ↓") : known.length ? t("Your website uses the plugin") : t("Add a website first"), href: scriptOpen.length ? `#script-tag-${scriptOpen[0].id}` : undefined, badge: !scriptOpen.length && known.length ? t("Not needed") : undefined },
    {
      icon: "{ }",
      title: "JavaScript SDK",
      text: t("Server-side JavaScript and Node. Translate strings in one call."),
      ready: true,
      action: t("Copy install"),
      onClick: copySdk,
      meta: sdkVersion ? `v${sdkVersion}` : undefined,
      link: { href: "https://www.npmjs.com/package/@verbvo/sdk", label: t("View on npm ↗") },
    },
    { icon: "API", title: t("REST API"), text: t("Any language, any backend. POST text, get translations back."), ready: true, action: t("API reference →"), href: "/developers#api" },
  ];

  return (
    <Loadable swr={list}>
      {({ projects }) => (
        <div className="flex flex-col gap-5">
          <section>
            <h2 className="text-xl">{t("Downloads")}</h2>
            <p className="mt-1.5 mb-4 text-sm text-muted">{t("Everything you need to connect your site. Pair each with an API key below.")}</p>
            <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              {downloads.map((d) => (
                <div key={d.title} className="flex flex-col gap-2.5 rounded-[14px] border border-line bg-card p-[18px]">
                  <span className="flex items-center justify-between">
                    <span className="flex size-9 items-center justify-center rounded-[10px] bg-gold-tint font-mono text-xs font-bold">{d.icon}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${d.ready ? "bg-success-tint text-success" : "bg-surface text-muted"}`}>{d.ready ? t("Available") : (d.badge ?? t("Coming soon"))}</span>
                  </span>
                  <b className="text-[15px]">{d.title}</b>
                  <span className="text-[13px] leading-snug text-body">{d.text}</span>
                  {d.onClick ? (
                    <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <button type="button" onClick={d.onClick} disabled={starting && d.title === t("WordPress plugin")} className={`${primaryButton} !min-h-10 !px-4 !text-[13px]`}>
                        {starting && d.title === t("WordPress plugin") ? t("Starting…") : d.action}
                      </button>
                      {d.meta && <span className="text-xs text-muted">{d.meta}</span>}
                      {d.link && (
                        <a href={d.link.href} target="_blank" rel="noreferrer" className={`${textLink} text-xs whitespace-nowrap`}>
                          {d.link.label}
                        </a>
                      )}
                    </span>
                  ) : d.href ? (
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
            <div key={p.id} className="flex flex-col gap-5">
              <ApiKeys projectId={p.id} projectName={p.name} keys={p.keys} onChange={() => list.mutate()} />
              <ScriptTag projectId={p.id} projectName={p.name} siteUrl={p.siteUrl} publicKey={p.publicKey} connections={p.connections} onChange={() => list.mutate()} />
            </div>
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
