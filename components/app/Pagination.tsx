"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useT } from "@/components/marketing/LangProvider";

const SIZES = [10, 25, 50];

/**
 * Paging for a table whose rows are all in memory. `rows` is the current page's slice; `bar` goes under the table.
 * The page snaps back into range when rows are removed or filtered away.
 */
export function usePaged<T>(items: T[], initialSize = 10) {
  const [size, setSize] = useState(initialSize);
  const [requested, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(requested, pages);
  return {
    rows: items.slice((page - 1) * size, page * size),
    bar: { total: items.length, page, pages, size, onPage: setPage, onSize: (n: number) => { setSize(n); setPage(1); } },
  };
}

export type PagerProps = ReturnType<typeof usePaged>["bar"];

/** "Showing 1–10 of 42", rows per page, and previous / next. Sits at the bottom of a table card. */
export function Pagination({ total, page, pages, size, onPage, onSize }: PagerProps) {
  const t = useT();
  const from = total ? (page - 1) * size + 1 : 0;
  const to = Math.min(total, page * size);
  const step = "inline-flex size-9 items-center justify-center rounded-lg border border-line-strong bg-card text-ink transition hover:bg-surface active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card";
  return (
    <nav aria-label={t("Pagination")} className="flex flex-wrap items-center justify-between gap-3 border-t border-hair bg-paper px-5 py-3 text-[13px] text-muted">
      <span aria-live="polite">{t("Showing {from}–{to} of {total}", { from, to, total })}</span>
      <span className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          {t("Rows per page")}
          <select value={size} onChange={(e) => onSize(Number(e.target.value))} className="h-9 rounded-lg border border-line-strong bg-card px-2 text-[13px] text-ink">
            {SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <span className="flex items-center gap-2">
          <button type="button" aria-label={t("Previous page")} disabled={page <= 1} onClick={() => onPage(page - 1)} className={step}>
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <span className="min-w-16 text-center text-ink">{t("{page} of {pages}", { page, pages })}</span>
          <button type="button" aria-label={t("Next page")} disabled={page >= pages} onClick={() => onPage(page + 1)} className={step}>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </span>
      </span>
    </nav>
  );
}

/** Wraps a table: `{(rows) => <table>…</table>}` gets one page of `items` and a pager underneath. */
export function Paged<T>({ items, size, children }: { items: T[]; size?: number; children: (rows: T[]) => React.ReactNode }) {
  const { rows, bar } = usePaged(items, size);
  return (
    <>
      {children(rows)}
      <Pagination {...bar} />
    </>
  );
}
