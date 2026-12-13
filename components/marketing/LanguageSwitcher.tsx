"use client";

import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Flag } from "@/components/marketing/Flag";
import { useT } from "@/components/marketing/LangProvider";
import { LANG_NAMES, localePath, LOCALES, splitPath } from "@/lib/i18n";

/** Picks the language of the marketing pages. Each choice is a real link to the same page in that language. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const t = useT();
  const pathname = usePathname();
  const { path } = splitPath(pathname);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={t("Language")}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 font-display text-[15px] font-medium hover:bg-surface"
      >
        <Flag lang={t.lang} />
        <span className="uppercase">{t.lang}</span>
        <ChevronDown size={15} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul id={listId} className="absolute right-0 z-40 mt-2 w-44 rounded-xl border border-line bg-card p-1.5 shadow-[0_18px_40px_-16px_rgba(14,17,22,0.3)]">
          {LOCALES.map((code) => (
            <li key={code}>
              <Link
                href={localePath(code, path)}
                hrefLang={code}
                lang={code}
                onClick={() => setOpen(false)}
                aria-current={code === t.lang ? "true" : undefined}
                className="flex min-h-10 items-center justify-between gap-3 rounded-lg px-3 text-[15px] hover:bg-surface aria-[current=true]:font-semibold"
              >
                <span className="flex items-center gap-2.5">
                  <Flag lang={code} />
                  {LANG_NAMES[code]}
                </span>
                {code === t.lang && <Check size={16} aria-hidden="true" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
