"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { Flag } from "@/components/marketing/Flag";
import { Select } from "@/components/Select";
import { darkButton } from "@/components/styles";
import { isLang, LANG_NAMES, type Lang, localePath, LOCALES, splitPath } from "@/lib/i18n";
import { writeLangCookie } from "@/lib/lang-cookie";

/** Set once the visitor has seen the question, so it is asked a single time. */
const ASKED_KEY = "verbvo-lang-asked";
const DELAY_MS = 3000;

const asked = () => {
  try {
    return localStorage.getItem(ASKED_KEY) === "1";
  } catch {
    return true; // can't remember an answer, so don't nag
  }
};
const markAsked = () => {
  try {
    localStorage.setItem(ASKED_KEY, "1");
  } catch {
    // nothing to do
  }
};

/**
 * A few seconds after a first visit, offers to pick the language. It starts on the language the browser asks for,
 * when we have it. Choosing (or closing) is remembered, and the question isn't asked again.
 */
export function LanguageWelcome() {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Lang>(t.lang);

  useEffect(() => {
    if (asked()) return;
    const timer = setTimeout(() => {
      const wanted = navigator.language.slice(0, 2).toLowerCase();
      setChoice(isLang(wanted) ? wanted : t.lang);
      setOpen(true);
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [t.lang]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  function close() {
    markAsked();
    setOpen(false);
  }

  function save() {
    markAsked();
    writeLangCookie(choice);
    setOpen(false);
    if (choice !== t.lang) window.location.assign(localePath(choice, splitPath(window.location.pathname).path));
  }

  if (!open) return null;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="lang-welcome-title"
      onClose={close}
      onClick={(e) => e.target === dialog.current && close()}
      className="confirm m-auto w-[min(92vw,520px)] rounded-2xl border border-line bg-card p-0 text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)]"
    >
      <div className="relative px-6 py-10 text-center sm:px-12 sm:py-12">
        <button type="button" onClick={close} aria-label={t("Close")} className="absolute top-3 end-3 flex size-10 items-center justify-center rounded-lg text-muted hover:bg-surface">
          <X size={18} aria-hidden="true" />
        </button>
        <h2 id="lang-welcome-title" className="text-3xl sm:text-[34px]">
          {t("Welcome to Verbvo")}
        </h2>
        <p className="mx-auto mt-3 mb-7 max-w-xs text-[15px] leading-normal text-body">{t("Choose the language you’d like to read Verbvo in.")}</p>
        <div className="text-start text-sm font-semibold">
          {t("Language")}
          <Select aria-label={t("Language")} value={choice} onChange={(v) => isLang(v) && setChoice(v)} options={LOCALES.map((code) => ({ value: code, label: LANG_NAMES[code], icon: <Flag lang={code} /> }))} />
        </div>
        <button type="button" onClick={save} className={`${darkButton} mt-4 min-h-12 w-full text-sm tracking-wide uppercase`}>
          {t("Save preferences")}
        </button>
      </div>
    </dialog>
  );
}
