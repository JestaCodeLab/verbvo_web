"use client";

import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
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

const LOOK: Record<ToastKind, { icon: typeof Info; chip: string; bar: string }> = {
  success: { icon: CircleCheck, chip: "bg-success-tint text-success", bar: "bg-success" },
  error: { icon: CircleAlert, chip: "bg-[#fde9e7] text-danger", bar: "bg-danger" },
  warning: { icon: TriangleAlert, chip: "bg-warn-tint text-warn", bar: "bg-gold" },
  info: { icon: Info, chip: "bg-gold-tint text-gold-deep", bar: "bg-gold" },
};

function ToastView({ item }: { item: ToastItem }) {
  const { icon: Icon, chip, bar } = LOOK[item.kind];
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
      className="toast pointer-events-auto relative w-full overflow-hidden rounded-xl border border-line bg-white shadow-[0_12px_32px_rgba(14,17,22,0.16)]"
    >
      <div className="flex items-start gap-3 p-3.5 pr-10">
        <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${chip}`}>
          <Icon size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0 py-0.5">
          <p className="text-sm font-semibold break-words text-ink">{item.title}</p>
          {item.text && <p className="mt-0.5 text-[13px] leading-snug break-words text-body">{item.text}</p>}
        </div>
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => dismissToast(item.id)}
        className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink"
      >
        <X size={16} aria-hidden="true" />
      </button>
      <span
        ref={barRef}
        aria-hidden="true"
        className={`toast-bar absolute inset-x-0 bottom-0 h-[3px] origin-left ${bar}`}
        style={{ animationDuration: `${item.duration}ms` }}
      />
    </div>
  );
}

function ConfirmDialog() {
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
      className="confirm m-auto w-[min(92vw,26rem)] rounded-2xl border border-line bg-white p-0 text-ink shadow-[0_24px_64px_rgba(14,17,22,0.28)]"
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
              className="inline-flex min-h-11 items-center rounded-[10px] border border-line-strong bg-white px-5 text-sm font-semibold transition hover:bg-surface active:scale-[0.98]"
            >
              {pending.cancelLabel ?? "Cancel"}
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => pending.resolve(true)}
              className={`inline-flex min-h-11 items-center rounded-[10px] px-5 text-sm font-semibold transition active:scale-[0.98] ${pending.danger ? "bg-danger text-white hover:bg-[#9a1d13]" : "bg-gold text-ink hover:bg-[#f0b800]"}`}
            >
              {pending.confirmLabel ?? "Confirm"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/** Draws every toast and confirmation dialog. Mounted once, in the root layout. */
export function Toaster() {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getServerToasts);
  return (
    <>
      <section
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col items-stretch gap-2.5 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[24rem]"
      >
        {toasts.map((item) => (
          <ToastView key={item.id} item={item} />
        ))}
      </section>
      <ConfirmDialog />
    </>
  );
}
