"use client";

import { Cable, CircleCheck } from "lucide-react";
import Link from "next/link";
import { localeOf } from "@/lib/i18n";
import { useT } from "@/components/marketing/LangProvider";
import type { T } from "@/lib/i18n";
import type { Connections } from "@/lib/types";

const KINDS = ["wordpress", "sdk", "script", "api"] as const;
/** A connection counts as live if the site has called Verbvo in the last week. */
const LIVE_MS = 7 * 24 * 60 * 60 * 1000;

const labels = (t: T) => ({ wordpress: t("WordPress plugin"), sdk: t("JavaScript SDK"), script: t("Script tag"), api: t("REST API") });

const isLive = (iso: string) => Date.now() - new Date(iso).getTime() < LIVE_MS;

function ago(t: T, iso: string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return t("just now");
  if (minutes < 60) return t("{n} min ago", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("{n} h ago", { n: hours });
  const days = Math.round(hours / 24);
  if (days < 31) return t("{n} d ago", { n: days });
  return new Date(iso).toLocaleDateString(localeOf(t.lang), { day: "numeric", month: "short", year: "numeric" });
}

/**
 * How this website reaches Verbvo, worked out from the requests it makes: the plugin, the SDK or the REST API.
 * A website connects one way, so only the most recent is shown. If it switches, the new one takes over.
 */
export function ConnectionStatus({ connections, developersHref = "/dashboard/settings/developers" }: { connections: Connections; developersHref?: string }) {
  const t = useT();
  const name = labels(t);
  const seen = KINDS.filter((k) => connections[k])
    .sort((a, b) => +new Date(connections[b]!.at) - +new Date(connections[a]!.at))
    .slice(0, 1);

  if (!seen.length) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-line-strong bg-card px-4 py-3 text-sm">
        <Cable size={18} aria-hidden="true" className="shrink-0 text-muted" />
        <span className="min-w-0 flex-1 text-body">
          <b className="text-ink">{t("Not connected yet")}</b> · {t("Install the WordPress plugin, add the script tag or call the API with one of your keys.")}
        </span>
        <Link href={developersHref} className="font-semibold text-gold-deep hover:underline">
          {t("Connect your site")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-line bg-card px-4 py-3 text-sm">
      <span className="font-semibold">{t("Connected via")}</span>
      {seen.map((kind) => {
        const c = connections[kind]!;
        const live = isLive(c.at);
        return (
          <span key={kind} className="inline-flex items-center gap-2" title={t("Last request {when}", { when: ago(t, c.at) })}>
            <CircleCheck size={16} aria-hidden="true" className={live ? "text-success" : "text-muted"} />
            <b>
              {name[kind]}
              {c.version ? ` v${c.version}` : ""}
            </b>
            <span className="text-muted">{live ? t("Last request {when}", { when: ago(t, c.at) }) : t("Not seen since {when}", { when: ago(t, c.at) })}</span>
          </span>
        );
      })}
    </div>
  );
}
