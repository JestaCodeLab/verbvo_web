/**
 * Toasts and confirmation dialogs, usable from anywhere in client code (`toast.success("Saved")`,
 * `await confirmAction({ ... })`). The <Toaster /> in the root layout draws them.
 */
export type ToastKind = "success" | "error" | "info" | "warning";

export type ToastItem = {
  id: number;
  kind: ToastKind;
  title: string;
  text?: string;
  /** Milliseconds on screen before it goes by itself. */
  duration: number;
  /** Playing its exit animation. */
  leaving: boolean;
};

const MAX_VISIBLE = 4;
const EXIT_MS = 220;
const DURATION: Record<ToastKind, number> = { success: 4000, info: 5000, warning: 6500, error: 7000 };

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());
const set = (next: ToastItem[]) => {
  items = next;
  emit();
};

export const subscribeToasts = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const getToasts = () => items;
const NONE: ToastItem[] = [];
export const getServerToasts = () => NONE;

export function dismissToast(id: number) {
  const target = items.find((t) => t.id === id);
  if (!target || target.leaving) return;
  set(items.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
  setTimeout(() => set(items.filter((t) => t.id !== id)), EXIT_MS);
}

function push(kind: ToastKind, title: string, text?: string) {
  // The same message twice in a row (a double click, a retry) shows once.
  if (items.some((t) => !t.leaving && t.kind === kind && t.title === title && t.text === text)) return;
  const live = items.filter((t) => !t.leaving);
  live.slice(0, Math.max(0, live.length - (MAX_VISIBLE - 1))).forEach((t) => dismissToast(t.id));
  const id = nextId++;
  set([...items, { id, kind, title, text, duration: DURATION[kind], leaving: false }]);
  return id;
}

export const toast = {
  success: (title: string, text?: string) => push("success", title, text),
  error: (title: string, text?: string) => push("error", title, text),
  info: (title: string, text?: string) => push("info", title, text),
  warning: (title: string, text?: string) => push("warning", title, text),
  dismiss: dismissToast,
};

// --- confirmation dialog --------------------------------------------------------------------------------------

export type ConfirmOptions = {
  title: string;
  text?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Styles the confirm button as destructive. */
  danger?: boolean;
};
export type PendingConfirm = ConfirmOptions & { resolve: (ok: boolean) => void };

let pendingConfirm: PendingConfirm | null = null;

export const subscribeConfirm = subscribeToasts;
export const getConfirm = () => pendingConfirm;
export const getServerConfirm = (): PendingConfirm | null => null;

/** Asks the person to confirm. Resolves true if they do, false if they cancel or press Escape. */
export function confirmAction(options: ConfirmOptions): Promise<boolean> {
  pendingConfirm?.resolve(false);
  return new Promise((resolve) => {
    pendingConfirm = {
      ...options,
      resolve: (ok) => {
        if (pendingConfirm?.resolve === resolve2) pendingConfirm = null;
        emit();
        resolve(ok);
      },
    };
    const resolve2 = pendingConfirm.resolve;
    emit();
  });
}
