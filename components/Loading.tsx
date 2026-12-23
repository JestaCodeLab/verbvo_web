"use client";

import { Bubble } from "@/components/Bubble";
import { useT } from "@/components/marketing/LangProvider";

/**
 * The page loader: the brand's bubble "o" turning, with the word underneath. Used wherever a screen is waiting for data.
 */
export function Loading({ label = "Loading" }: { label?: string }) {
  const t = useT();
  return (
    <div role="status" className="flex min-h-[50vh] flex-1 flex-col items-center justify-center gap-3 p-10">
      <Bubble size={44} strokeWidth={96} className="animate-[vb-turn_1.15s_cubic-bezier(0.55,0.15,0.35,0.85)_infinite] motion-reduce:animate-none" />
      <span className="text-sm font-semibold text-muted">{t(label)}…</span>
    </div>
  );
}
