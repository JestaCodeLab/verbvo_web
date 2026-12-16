"use client";

import type { LucideIcon } from "lucide-react";
import { useT } from "@/components/marketing/LangProvider";
import { bubbleShape } from "@/components/Bubble";
import type { TranslationStatus } from "@/lib/types";

export function PageHeader({ title, text, children }: { title: string; text?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] break-words">{title}</h1>
        {text && <p className="mt-1.5 text-sm text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}

const STATUS: Record<TranslationStatus, string> = {
  ai: "bg-gold-tint text-gold-deep",
  edited: "bg-surface text-strong",
  approved: "bg-success-tint text-success",
};

export function StatusChip({ status }: { status: TranslationStatus }) {
  const t = useT();
  const label = { ai: t("Needs review"), edited: t("Edited"), approved: t("Approved") }[status];
  return <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap ${STATUS[status]}`}>{label}</span>;
}

/** What to show where a list or table has nothing in it: an icon, a title, a line of help, and a button if there is a next step. */
export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <span className={`mb-4 flex size-12 items-center justify-center bg-gold-tint text-gold-deep ${bubbleShape}`}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <h3 className="text-lg">{title}</h3>
      {text && <p className="mt-1.5 max-w-sm text-sm leading-normal text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Meter({ label, value, max, dark = false }: { label: string; value: number; max: number; dark?: boolean }) {
  const percent = Math.min(100, (value / max) * 100);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={`h-2 overflow-hidden rounded-full ${dark ? "bg-[#2b2b2b]" : "bg-edge"}`}>
      <div className="meter-fill h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
    </div>
  );
}
