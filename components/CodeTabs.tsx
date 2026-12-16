"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";

export function CodeTabs({ tabs, maxHeight }: { tabs: { label: string; code: string }[]; maxHeight?: number }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  return (
    <div className="min-w-0 overflow-hidden rounded-[14px] border border-night-line bg-night">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-night-line px-3 py-2.5">
        <div role="tablist" className="flex flex-wrap gap-1">
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => {
                setActive(i);
                setCopied(false);
              }}
              className="rounded-md px-3 py-1.5 font-mono text-[13px] text-[#8a919c] aria-selected:bg-night-line aria-selected:text-white"
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(tabs[active].code);
              setCopied(true);
              toast.success("Code copied to clipboard");
            } catch {
              toast.error("Couldn’t copy", "Select the code and copy it by hand.");
            }
          }}
          className="rounded-md bg-night-line px-3 py-1.5 text-[13px] font-semibold text-white"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-auto p-6 font-mono text-sm leading-7 text-[#d7dbe2]" style={maxHeight ? { maxHeight } : undefined}>{tabs[active].code}</pre>
    </div>
  );
}
