"use client";

import { Check, Copy, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { card, darkButton, secondaryButton } from "@/components/styles";
import { API_URL, request } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";
import type { Connections } from "@/lib/types";

/** The plugin counts as "in charge" if it has called Verbvo this recently. The API uses the same rule. */
const PLUGIN_ACTIVE_MS = 7 * 24 * 60 * 60 * 1000;
export const pluginActive = (c: Connections) => !!c.wordpress && Date.now() - new Date(c.wordpress.at).getTime() < PLUGIN_ACTIVE_MS;

export function ScriptTag({ projectId, projectName, siteUrl, publicKey, connections, onChange }: { projectId: string; projectName: string; siteUrl: string | null; publicKey: string; connections: Connections; onChange: () => void }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);
  const blocked = pluginActive(connections);
  const host = siteUrl ? siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";

  const snippet = `<!-- Paste before </head> on every page -->\n<script src="${API_URL}/v1/script.js"\n  data-key="${publicKey}"\n  defer></script>\n\n<!-- Leave something out of translation -->\n<span data-verbvo="ignore">Your Brand™</span>`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      toast.success(t("Snippet copied"));
    } catch {
      toast.error(t("Couldn’t copy"), t("Select the snippet and copy it by hand."));
    }
  }

  async function roll() {
    if (!(await confirmAction({ title: t("Roll the public key?"), text: t("The snippet on your site stops working until you paste the new one."), confirmLabel: t("Roll key"), danger: true }))) return;
    setPending(true);
    const { error } = await request("POST", `projects/${projectId}/public-key/roll`, {});
    setPending(false);
    if (error) return void toast.error(t("Couldn’t roll the key"), t(error));
    toast.success(t("Key rolled"), t("Copy the new snippet into your site."));
    setCopied(false);
    onChange();
  }

  return (
    <section id={`script-tag-${projectId}`} className={`${card} scroll-mt-24 p-6`}>
      <h2 className="text-lg">{t("Script tag · {name}", { name: projectName })}</h2>
      <p className="mt-1 text-sm text-muted">{t("One line for any website or CMS, if you can’t install the WordPress plugin. It translates the page in the visitor’s browser.")}</p>

      {blocked ? (
        <div role="note" className="mt-4 flex gap-3 rounded-lg bg-gold-tint p-4 text-sm">
          <TriangleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-gold-deep" />
          <span>
            <b>{t("This website is connected through the WordPress plugin.")}</b> {t("Use one method per website. With both, the plugin and the script would each try to translate the page, so the script stays off while the plugin is in use.")}
          </span>
        </div>
      ) : (
        <>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-ink p-4 font-mono text-[13px] leading-relaxed text-night-text">{snippet}</pre>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={copy} className={darkButton}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? t("Copied") : t("Copy snippet")}
            </button>
            <button type="button" onClick={roll} disabled={pending} className={secondaryButton}>
              {t("Roll key")}
            </button>
          </div>
          <p className="mt-3 text-[13px] leading-normal text-muted">
            {host ? t("This key is safe to put in a page. It only works on {site}, and it can only fetch approved translations.", { site: host }) : t("This key is safe to put in a page. It only works on your website, and it can only fetch approved translations.")}{" "}
            {t("Search engines may not see translations made in the browser. For SEO, use the plugin or the SDK.")}
          </p>
        </>
      )}
    </section>
  );
}
