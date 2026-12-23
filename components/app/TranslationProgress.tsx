"use client";

import { CircleAlert, CircleCheck, Clock, LoaderCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import { mutate } from "swr";
import { useLanguageName } from "@/components/app/useLanguageName";
import { useT } from "@/components/marketing/LangProvider";
import { card } from "@/components/styles";
import { request } from "@/lib/api-client";
import { useApi } from "@/lib/hooks";
import type { LanguageCode } from "@/lib/languages";
import { confirmAction, toast } from "@/lib/toast";
import type { TranslationQueue } from "@/lib/types";

export const queueKey = (id: string) => `projects/${id}/pages/queue`;

/** The background translation run, asked for again every couple of seconds while it's going. */
export const useTranslationQueue = (id: string) => useApi<TranslationQueue>(queueKey(id), { refreshInterval: (q) => (q?.status === "running" ? 1500 : 0), revalidateOnFocus: true });

/** What is being translated: the page and language now, the ones just finished and the ones next. */
export function TranslationProgress({ id, canStop }: { id: string; canStop: boolean }) {
  const t = useT();
  const name = useLanguageName();
  const { data: queue } = useTranslationQueue(id);
  const items = queue?.items ?? [];
  const done = items.filter((i) => i.status === "done").length;
  const status = queue?.status;

  // Pages move between tabs as they finish, so the lists are asked for again each time one does.
  const seen = useRef<{ done: number; status?: string }>({ done: 0 });
  useEffect(() => {
    const before = seen.current;
    if (!status || (before.done === done && before.status === status)) return;
    seen.current = { done, status };
    if (!before.status) return;
    mutate(`projects/${id}/pages`);
    mutate(`projects/${id}/seo`);
    if (before.status === "running" && status === "done") toast.success(done === 1 ? t("Translated 1 page") : t("Translated {n} pages", { n: done }));
  }, [done, status, id, t]);

  if (status !== "running" && status !== "failed") return null;
  const running = status === "running";
  const at = items.findIndex((i) => i.status === "translating" || i.status === "failed");
  const from = Math.max(0, (at === -1 ? done : at) - 2);
  const shown = items.slice(from, from + 6);

  async function stop() {
    if (running && !(await confirmAction({ title: t("Stop translating?"), text: t("Pages already translated stay translated. The rest wait under New pages."), confirmLabel: t("Stop translating"), danger: true }))) return;
    const { error } = await request("DELETE", queueKey(id));
    if (error) return void toast.error(t("That didn’t work"), t(error));
    mutate(queueKey(id));
    mutate(`projects/${id}/pages`);
  }

  return (
    <section className={`${card} mb-[18px] overflow-hidden`} aria-label={t("Translation progress")}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4 pb-3">
        <div role="status">
          <h2 className="text-lg">{running ? t("Translating your pages") : t("Translation stopped")}</h2>
          <p className="mt-[3px] text-[13px] text-muted">
            {t("{done} of {total} pages done", { done, total: items.length })}
            {queue?.error ? ` · ${t(queue.error)}` : ""}
          </p>
        </div>
        {canStop && (
          <button type="button" onClick={stop} className="rounded-lg border border-line-strong bg-card px-3 py-2 text-[13px] font-semibold transition hover:bg-surface active:scale-[0.98]">
            {running ? t("Stop") : t("Dismiss")}
          </button>
        )}
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done} className="mx-[18px] mb-3 h-1.5 rounded-sm bg-hair">
        <div className="h-1.5 rounded-sm bg-gold transition-[width] duration-500" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
      </div>
      <ol>
        {shown.map((item) => (
          <li key={item.pageId} aria-current={item.status === "translating" ? "step" : undefined} className="flex items-center gap-3 border-t border-hair px-[18px] py-2.5 aria-[current=step]:bg-gold-tint">
            {item.status === "done" ? (
              <CircleCheck size={17} aria-hidden="true" className="flex-none text-success" />
            ) : item.status === "translating" && running ? (
              <LoaderCircle size={17} aria-hidden="true" className="flex-none animate-spin text-gold-deep motion-reduce:animate-none" />
            ) : item.status === "failed" ? (
              <CircleAlert size={17} aria-hidden="true" className="flex-none text-danger" />
            ) : (
              <Clock size={17} aria-hidden="true" className="flex-none text-muted" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{item.title}</p>
              <p className="truncate font-mono text-xs text-muted">{item.path}</p>
            </div>
            <span className="text-end text-[12.5px] text-muted">
              {item.status === "done"
                ? t("Done")
                : item.status === "failed"
                  ? t("Not finished")
                  : item.status === "waiting" || !running
                    ? t("Waiting")
                    : item.lang
                      ? t("Translating into {language} ({n} of {total})", { language: name(item.lang as LanguageCode), n: item.langsDone + 1, total: item.langsTotal })
                      : t("Translating…")}
            </span>
          </li>
        ))}
      </ol>
      {items.length > from + shown.length && <p className="border-t border-hair px-[18px] py-2.5 text-[13px] text-muted">{t("{n} more waiting", { n: items.length - from - shown.length })}</p>}
    </section>
  );
}
