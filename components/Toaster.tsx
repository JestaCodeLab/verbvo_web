"use client";

import { Check, Info, TriangleAlert, X } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  dismissToast,
  getConfirm,
  getServerConfirm,
  getServerToasts,
  getToasts,
  subscribeConfirm,
  subscribeToasts,
  type ToastItem,
  type ToastKind,
} from "@/lib/toast";
import { readLangCookie, subscribeLang } from "@/lib/lang-cookie";

/** The toaster sits outside the page's language provider, so its few fixed words are kept here. */
const WORDS = {
  en: { dismiss: "Dismiss", notifications: "Notifications", cancel: "Cancel", confirm: "Confirm" },
  fr: { dismiss: "Fermer", notifications: "Notifications", cancel: "Annuler", confirm: "Confirmer" },
  es: { dismiss: "Cerrar", notifications: "Notificaciones", cancel: "Cancelar", confirm: "Confirmar" },
  ar: { dismiss: "إغلاق", notifications: "الإشعارات", cancel: "إلغاء", confirm: "تأكيد" },
  pt: { dismiss: "Fechar", notifications: "Notificações", cancel: "Cancelar", confirm: "Confirmar" },
  de: { dismiss: "Schließen", notifications: "Benachrichtigungen", cancel: "Abbrechen", confirm: "Bestätigen" },
};
const useWords = () => WORDS[useSyncExternalStore(subscribeLang, readLangCookie, () => "en" as const)];

// A soft tinted card with a solid badge, so each kind is recognised by colour at a glance.
const LOOK: Record<ToastKind, { icon: typeof Info; card: string; badge: string; bar: string }> = {
  success: { icon: Check, card: "bg-[#eaf7f0] border-[#b9e3cd]", badge: "bg-[#1b7a4b] text-white", bar: "bg-[#1b7a4b]" },
  error: { icon: X, card: "bg-[#fdeceb] border-[#f4c4bf]", badge: "bg-[#b42318] text-white", bar: "bg-[#b42318]" },
  warning: { icon: TriangleAlert, card: "bg-[#fff6d6] border-[#f0dc8a]", badge: "bg-gold text-[#0b0b0b]", bar: "bg-gold" },
  info: { icon: Info, card: "bg-[#eef2ff] border-[#cbd6f7]", badge: "bg-[#3549a8] text-white", bar: "bg-[#3549a8]" },
};

function ToastView({ item }: { item: ToastItem }) {
  const words = useWords();
  const { icon: Icon, card, badge, bar } = LOOK[item.kind];
  const left = useRef(item.duration);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const barRef = useRef<HTMLSpanElement>(null);

  const start = () => {
    startedAt.current = Date.now();
    timer.current = setTimeout(() => dismissToast(item.id), left.current);
    if (barRef.current) barRef.current.style.animationPlayState = "running";
  };
  const pause = () => {
    clearTimeout(timer.current);
    left.current = Math.max(800, left.current - (Date.now() - startedAt.current));
    if (barRef.current) barRef.current.style.animationPlayState = "paused";
  };

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role={item.kind === "error" ? "alert" : "status"}
      data-state={item.leaving ? "leaving" : "open"}
      onMouseEnter={pause}
      onMouseLeave={start}
      onFocus={pause}
      onBlur={start}
      className={`toast pointer-events-auto relative flex w-full max-w-[28rem] items-center gap-3 overflow-hidden rounded-2xl border py-3 pe-3 ps-3 text-[#0b0b0b] shadow-[0_14px_36px_-14px_rgba(14,17,22,0.35)] ${card}`}
    >
      <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${badge}`}>
        <Icon size={17} strokeWidth={2.75} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-snug font-semibold break-words">{item.title}</p>
        {item.text && <p className="mt-0.5 text-[13px] leading-snug break-words text-[#3a3f47]">{item.text}</p>}
      </div>
      <button
        type="button"
        aria-label={words.dismiss}
        onClick={() => dismissToast(item.id)}
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#5c626b] transition-colors hover:bg-black/5 hover:text-[#0b0b0b]"
      >
        <X size={15} aria-hidden="true" />
      </button>
      <span
        ref={barRef}
        aria-hidden="true"
        className={`toast-bar absolute inset-x-0 bottom-0 h-[2px] origin-left opacity-60 ${bar}`}
        style={{ animationDuration: `${item.duration}ms` }}
      />
    </div>
  );
}

function ConfirmDialog() {
  const words = useWords();
  const pending = useSyncExternalStore(subscribeConfirm, getConfirm, getServerConfirm);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (pending && !dialog.open) dialog.showModal();
    if (!pending && dialog.open) dialog.close();
  }, [pending]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        pending?.resolve(false);
      }}
      onClick={(e) => {
        if (e.target === ref.current) pending?.resolve(false);
      }}
      className="confirm m-auto w-[min(92vw,26rem)] rounded-2xl border border-line bg-card p-0 text-ink shadow-[0_24px_64px_rgba(14,17,22,0.28)]"
    >
      {pending && (
        <div className="p-6">
          <h2 id="confirm-title" className="text-lg">
            {pending.title}
          </h2>
          {pending.text && <p className="mt-2 text-sm leading-normal text-body">{pending.text}</p>}
          <div className="mt-6 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => pending.resolve(false)}
              className="inline-flex min-h-11 items-center rounded-[10px] border border-line-strong bg-card px-5 text-sm font-semibold transition hover:bg-surface active:scale-[0.98]"
            >
              {pending.cancelLabel ?? words.cancel}
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => pending.resolve(true)}
              className={`inline-flex min-h-11 items-center rounded-[10px] px-5 text-sm font-semibold transition active:scale-[0.98] ${pending.danger ? "bg-danger text-white hover:bg-[#9a1d13]" : "bg-gold text-ink hover:bg-[#f0b800]"}`}
            >
              {pending.confirmLabel ?? words.confirm}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/** Draws every toast and confirmation dialog. Mounted once, in the root layout. */
export function Toaster() {
  const words = useWords();
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getServerToasts);
  return (
    <>
      <section
        aria-label={words.notifications}
        className="pointer-events-none fixed inset-x-3 top-3 z-[60] flex flex-col items-center gap-2.5 sm:top-5"
      >
        {toasts.map((item) => (
          <ToastView key={item.id} item={item} />
        ))}
      </section>
      <ConfirmDialog />
    </>
  );
}
