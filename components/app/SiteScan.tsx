"use client";

import { Radar } from "lucide-react";
import { useState } from "react";
import { mutate } from "swr";
import { EmptyState } from "@/components/app/ui";
import { useT } from "@/components/marketing/LangProvider";
import { secondaryButton } from "@/components/styles";
import { api } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import { confirmAction, toast } from "@/lib/toast";
import type { ScanStatus } from "@/lib/types";

const button = "rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-charcoal active:scale-[0.98] disabled:opacity-60";

/**
 * "Start translating": asks first, then scans the website in the background, lists its pages and keeps this screen up to
 * date while it runs. With `auto` on, the server then translates them. `compact` is the small button for a screen that already has pages.
 */
export function SiteScan({ id, host, canEdit, auto, compact = false }: { id: string; host: string; canEdit: boolean; auto: boolean; compact?: boolean }) {
  const t = useT();
  const key = `projects/${id}/crawl`;
  const [starting, setStarting] = useState(false);
  const scan = useApi<ScanStatus>(key, {
    refreshInterval: (s) => (s?.status === "running" ? 2000 : 0),
    // When a scan ends, the page list has changed.
    onSuccess: (s) => {
      if (s.status !== "done") return;
      mutate(`projects/${id}/pages`);
      mutate(`projects/${id}/pages/queue`);
    },
  });
  const s = scan.data;
  const running = starting || s?.status === "running";

  async function start() {
    const ok = await confirmAction({
      title: compact ? t("Scan your site again?") : t("Start translating"),
      text: auto
        ? t("We’ll visit {site} to find its pages, then translate them into your languages. This uses words from your plan. Pages that are private or hidden from search engines are skipped.", { site: host || t("your website") })
        : t("We’ll visit {site} to find its pages and the text on them, then list them here. Nothing is translated or charged yet. Pages that are private or hidden from search engines are skipped.", { site: host || t("your website") }),
      confirmLabel: t("Scan my site"),
    });
    if (!ok) return;
    setStarting(true);
    const { error } = await api(key);
    setStarting(false);
    if (error) return void toast.error(t("We couldn’t start the scan"), t(error));
    mutate(key);
  }

  const progress = running ? (
    <p role="status" className="text-sm text-strong">
      {s?.pages ? t("Reading your site… found {n} pages so far", { n: s.pages }) : t("Reading your site…")}
    </p>
  ) : null;

  if (compact) {
    if (!canEdit) return null;
    return running ? (
      <span className="self-center text-[13px] text-muted">{progress}</span>
    ) : (
      <button type="button" onClick={start} className={secondaryButton}>
        {t("Scan site")}
      </button>
    );
  }

  const failed = s?.status === "failed";
  const done = s?.status === "done";
  return (
    <EmptyState
      icon={Radar}
      title={running ? t("Scanning your site") : done ? t("We couldn’t find any pages") : t("Let’s find your pages")}
      text={
        running
          ? t("This takes a minute or two. You can stay on this screen: your pages will appear as they’re found.")
          : failed
            ? t(s?.error || "We couldn’t read your website. Check the address is right and public, then try again.")
            : done
              ? t("The scan finished but found no readable pages. If your site draws its text in the browser, send it with the SDK or the script tag instead.")
              : auto
                ? t("We’ll scan {site}, find its pages and translate them into your languages. This uses words from your plan.", { site: host || t("your website") })
                : t("We’ll scan {site}, list its pages and show the words on each. Then you choose the languages and translate.", { site: host || t("your website") })
      }
      action={
        running ? (
          progress
        ) : canEdit ? (
          <button type="button" onClick={start} className={button}>
            {failed || done ? t("Try again") : t("Start translating")}
          </button>
        ) : undefined
      }
    />
  );
}
