"use client";

import { Mail, ShieldCheck, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { api } from "@/lib/api-client";
import { field, primaryButton, secondaryButton } from "@/components/styles";
import { toast } from "@/lib/toast";

type Method = "email" | "app";

/** Asks the person to confirm it's them, with a code from an email or, if they have one, their authenticator app. */
export function UnlockDialog({ open, hasApp, onDone }: { open: boolean; hasApp: boolean; onDone: (unlocked: boolean) => void }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const [method, setMethod] = useState<Method>(hasApp ? "app" : "email");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setMethod(hasApp ? "app" : "email");
      setSent(false);
      setCode("");
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, hasApp]);

  async function send() {
    setPending(true);
    const { error } = await api("keys/unlock/send");
    setPending(false);
    if (error) return void toast.error(t("Couldn’t send the code"), t(error));
    setSent(true);
    toast.success(t("Code sent"), t("Check your email."));
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const { error } = await api("keys/unlock", { method, code: code.replace(/\s/g, "") });
    setPending(false);
    if (error) {
      setCode("");
      return void toast.error(t("Couldn’t verify the code"), t(error));
    }
    onDone(true);
  }

  const tab = (id: Method, icon: React.ReactNode, label: string) => (
    <button
      type="button"
      aria-pressed={method === id}
      onClick={() => {
        setMethod(id);
        setCode("");
      }}
      className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-muted aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-sm"
    >
      {icon}
      {label}
    </button>
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby="unlock-title"
      onCancel={(e) => {
        e.preventDefault();
        onDone(false);
      }}
      onClick={(e) => e.target === ref.current && onDone(false)}
      className="confirm m-auto w-[min(92vw,26rem)] rounded-2xl border border-line bg-card p-0 text-ink shadow-[0_24px_64px_rgba(14,17,22,0.28)]"
    >
      <form onSubmit={verify} className="p-6">
        <span className="flex size-11 items-center justify-center rounded-xl bg-gold-tint">
          <ShieldCheck size={22} aria-hidden="true" />
        </span>
        <h2 id="unlock-title" className="mt-4 text-lg">
          {t("Confirm it’s you")}
        </h2>
        <p className="mt-2 text-sm leading-normal text-body">{t("Enter a code to copy your API key. You won’t be asked again for 5 minutes.")}</p>

        {hasApp && (
          <div role="group" aria-label={t("How to confirm")} className="mt-4 flex gap-1 rounded-[10px] bg-surface p-1">
            {tab("app", <Smartphone size={15} aria-hidden="true" />, t("Authenticator app"))}
            {tab("email", <Mail size={15} aria-hidden="true" />, t("Email code"))}
          </div>
        )}

        {method === "email" && !sent ? (
          <p className="mt-4 text-sm text-body">{t("We’ll email a 6-digit code to your address.")}</p>
        ) : (
          <label className="mt-4 block text-sm font-semibold">
            {method === "app" ? t("Code from your authenticator app") : t("Code from your email")}
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
              pattern="\d{6}"
              placeholder="000000"
              className={`${field} text-center font-mono text-xl tracking-[0.3em]`}
            />
          </label>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button type="button" onClick={() => onDone(false)} className={secondaryButton}>
            {t("Cancel")}
          </button>
          {method === "email" && !sent ? (
            <button type="button" disabled={pending} onClick={send} className={primaryButton}>
              {pending ? t("Sending…") : t("Send code")}
            </button>
          ) : (
            <button type="submit" disabled={pending || code.length !== 6} className={primaryButton}>
              {pending ? t("Checking…") : t("Confirm")}
            </button>
          )}
        </div>
        {method === "email" && sent && (
          <button type="button" disabled={pending} onClick={send} className="mt-3 text-[13px] font-semibold text-gold-deep hover:underline disabled:opacity-60">
            {t("Send the code again")}
          </button>
        )}
      </form>
    </dialog>
  );
}
