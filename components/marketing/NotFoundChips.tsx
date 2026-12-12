"use client";

import { useState } from "react";
import { bubbleChip } from "@/components/Bubble";

const LANGUAGES = [
  ["EN", "Page not found"],
  ["FR", "Page introuvable"],
  ["ES", "Página no encontrada"],
  ["DE", "Seite nicht gefunden"],
  ["JA", "ページが見つかりません"],
];

/** "Page not found" in five languages. Picking one just highlights it. */
export function NotFoundChips() {
  const [selected, setSelected] = useState("EN");
  return (
    <div className="mb-8 flex flex-wrap justify-center gap-2.5">
      {LANGUAGES.map(([code, text]) => (
        <button
          key={code}
          type="button"
          aria-pressed={selected === code}
          onClick={() => setSelected(code)}
          className={`${bubbleChip} inline-flex items-center gap-2 border border-line-strong bg-white px-4 py-2.5 text-[15px] font-semibold whitespace-nowrap aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:shadow-[0_12px_30px_-14px_rgba(0,0,0,0.35)]`}
        >
          <b className="text-[11px] font-bold tracking-[0.06em] opacity-60">
            {code}
          </b>
          <span lang={code.toLowerCase()}>{text}</span>
        </button>
      ))}
    </div>
  );
}
