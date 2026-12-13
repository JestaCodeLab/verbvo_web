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

const STATUS: Record<TranslationStatus, { label: string; style: string }> = {
  ai: { label: "Not live yet", style: "bg-gold-tint text-gold-deep" },
  edited: { label: "Edited", style: "bg-[#efefea] text-[#3a3f47]" },
  approved: { label: "Approved", style: "bg-success-tint text-success" },
};

export function StatusChip({ status }: { status: TranslationStatus }) {
  return <span className={`inline-block rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap ${STATUS[status].style}`}>{STATUS[status].label}</span>;
}

export function Meter({ label, value, max, dark = false }: { label: string; value: number; max: number; dark?: boolean }) {
  const percent = Math.min(100, (value / max) * 100);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={`h-2 overflow-hidden rounded-full ${dark ? "bg-[#2b2b2b]" : "bg-[#e2e2db]"}`}>
      <div className="meter-fill h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
    </div>
  );
}
