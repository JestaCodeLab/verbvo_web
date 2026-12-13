"use client";

import { Mail, Smartphone } from "lucide-react";
import { useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { api } from "@/lib/api-client";
import { confirmAction } from "@/lib/toast";
import { PasswordInput } from "./PasswordInput";
import { secondaryButton } from "./styles";

type Props = {
  email: string;
  /** Whether an authenticator app is already set up. */
  enabled: boolean;
  onChange?: (enabled: boolean) => void;
};

function downloadCodes(codes: string[]) {
  const file = new Blob([`verbvo backup codes\nEach code works once. Keep them somewhere safe.\n\n${codes.join("\n")}\n`], { type: "text/plain" });
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: "verbvo-backup-codes.txt" });
  link.click();
  URL.revokeObjectURL(link.href);
}

/**
 * Two-step verification, as in the setup wizard: emailed codes are always on, and an authenticator app can be
 * added. Used in the wizard and in Settings.
 */
export function TwoStep({ email, enabled, onChange }: Props) {
  const t = useT();
  const [on, setOn] = useState(enabled);
  const [stage, setStage] = useState<"idle" | "setup" | "codes" | "password">("idle");
  const [setup, setSetup] = useState<{ qr: string; key: string }>();
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [password, setPassword] = useState("");
  const [action, setAction] = useState<"disable" | "backup-codes" | "reset">("disable");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const done = (value: boolean) => {
    setOn(value);
    onChange?.(value);
  };

  async function start() {
    setPending(true);
    const { error: problem, data } = await api<{ qr: string; key: string }>("auth/2fa/setup");
    setPending(false);
    if (problem || !data) return setError(t(problem));
    setError("");
    setSetup(data);
    setStage("setup");
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const { error: problem, data } = await api<{ backupCodes: string[] }>("auth/2fa/enable", { code });
    setPending(false);
    if (problem || !data) return setError(t(problem));
    setError("");
    setCodes(data.backupCodes);
    setStage("codes");
    done(true);
  }

  async function confirmPassword(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const { error: problem, data } = await api<{ backupCodes?: string[]; qr?: string; key?: string }>(`auth/2fa/${action}`, { password });
    setPending(false);
    if (problem) return setError(t(problem));
    setError("");
    setPassword("");
    if (action === "reset" && data?.qr && data.key) {
      // The old app is gone; set up the new one right here.
      setSetup({ qr: data.qr, key: data.key });
      setCode("");
      setStage("setup");
      return done(false);
    }
    if (action === "disable") {
      setStage("idle");
      return done(false);
    }
    setCodes(data?.backupCodes ?? []);
    setStage("codes");
  }

  const ask = async (next: "disable" | "backup-codes" | "reset") => {
    const ok = await confirmAction(
      next === "reset"
        ? { title: t("Reset the authenticator app?"), text: t("Your old app stops working right away and your other devices are signed out. You’ll set up a new app now."), confirmLabel: t("Reset app"), danger: true }
        : next === "disable"
        ? { title: t("Turn off the authenticator app?"), text: t("Your account will be protected by email codes only."), confirmLabel: t("Turn off"), danger: true }
        : { title: t("Get new backup codes?"), text: t("Your current backup codes stop working."), confirmLabel: t("Get new codes"), danger: true },
    );
    if (!ok) return;
    setAction(next);
    setError("");
    setStage("password");
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-4 rounded-[14px] border-2 border-ink bg-white px-5 py-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-tint">
          <Mail size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <b className="text-base">{t("Email codes")}</b>
            <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold">{on ? t("Backup") : t("Default")}</span>
          </p>
          <p className="mt-0.5 text-sm break-words text-muted">
            {t("Sent to {email}", { email })} · <span className="font-semibold text-success">{t("Verified ✓")}</span>
          </p>
        </div>
        <span className="rounded-lg bg-success-tint px-2.5 py-1.5 text-[13px] font-bold text-success">{t("On")}</span>
      </div>

      <div className={`rounded-[14px] border bg-white px-5 py-5 ${on || stage !== "idle" ? "border-2 border-ink" : "border-edge"}`}>
        <div className="flex items-center gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f1f1ec]">
            <Smartphone size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2">
              <b className="text-base">{t("Authenticator app")}</b>
              <span className="rounded-full bg-gold-tint px-2 py-0.5 text-[11px] font-bold text-gold-deep">{t("More secure")}</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">{t("Google Authenticator, Microsoft Authenticator, 1Password and others. Works offline.")}</p>
          </div>
          {on ? (
            <span className="rounded-[10px] bg-success-tint px-3.5 py-2.5 text-sm font-semibold text-success">{t("On")}</span>
          ) : stage === "setup" ? (
            <button type="button" onClick={() => setStage("idle")} className={secondaryButton}>
              {t("Cancel")}
            </button>
          ) : (

            <button type="button" disabled={pending} onClick={start} className="min-h-11 rounded-[10px] bg-gold px-3.5 text-sm font-semibold disabled:opacity-60">
              {t("Set up")}
            </button>
          )}
        </div>

        {stage === "setup" && setup && (
          <form onSubmit={confirm} className="mt-5 flex flex-wrap gap-6 border-t border-line pt-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qr} alt={t("QR code for your authenticator app")} width={168} height={168} className="size-[168px] shrink-0 rounded-xl border border-edge p-2.5" />
            <div className="min-w-60 flex-1 text-sm leading-normal text-[#3a3f47]">
              <ol className="mb-3 list-decimal ps-[18px]">
                <li>{t("Scan this code with your app.")}</li>
                <li>
                  {t("Or enter this key:")} <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[13px] break-all">{setup.key}</code>
                </li>
                <li>{t("Type the 6-digit code it shows.")}</li>
              </ol>
              <div className="flex gap-2.5">
                <input aria-label={t("6-digit code from your app")} inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="123 456" value={code} onChange={(e) => setCode(e.target.value)} className="w-36 rounded-[10px] border border-line-strong px-3 py-2.5 font-display text-base font-semibold tracking-[0.12em]" />
                <button type="submit" disabled={pending || code.replace(/\D/g, "").length !== 6} className="min-h-11 rounded-[10px] bg-ink px-4 text-sm font-semibold text-white disabled:opacity-60">
                  {t("Verify")}
                </button>
              </div>
            </div>
          </form>
        )}

        {stage === "codes" && (
          <div className="mt-4 rounded-[10px] bg-success-tint px-3.5 py-3 text-sm text-success">
            <p className="font-semibold">{t("Authenticator connected. We’ll ask for your app code first, and email stays as a backup.")}</p>
          </div>
        )}

        {on && stage === "idle" && (
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <button type="button" onClick={() => ask("backup-codes")} className="text-gold-deep">
              {t("Get new backup codes")}
            </button>
            <button type="button" onClick={() => ask("reset")} className="text-gold-deep">
              {t("Lost your phone? Set up a new app")}
            </button>
            <button type="button" onClick={() => ask("disable")} className="text-danger">
              {t("Turn off")}
            </button>
          </div>
        )}

        {stage === "password" && (
          <form onSubmit={confirmPassword} className="mt-4 border-t border-line pt-4">
            <label htmlFor="twostep-password" className="text-sm font-semibold">
              {action === "disable" ? t("Enter your password to turn off the authenticator app") : action === "reset" ? t("Enter your password to reset the authenticator app") : t("Enter your password to get new backup codes")}
            </label>
            <PasswordInput id="twostep-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            <div className="mt-3 flex gap-2.5">
              <button type="submit" disabled={pending} className="min-h-11 rounded-[10px] bg-ink px-4 text-sm font-semibold text-white disabled:opacity-60">
                {t("Continue")}
              </button>
              <button type="button" onClick={() => setStage("idle")} className={secondaryButton}>
                {t("Cancel")}
              </button>
            </div>
          </form>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {stage === "codes" && codes.length > 0 ? (
        <div className="rounded-[14px] border border-edge bg-white p-5">
          <p className="mb-1 font-semibold">{t("Your backup codes")}</p>
          <p className="mb-3 text-sm text-body">{t("Each works once, if you lose your phone. They won’t be shown again.")}</p>
          <ul className="mb-4 grid grid-cols-2 gap-2 font-mono text-sm">
            {codes.map((c) => (
              <li key={c} className="rounded-lg bg-surface px-3 py-2">
                {c}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => downloadCodes(codes)} className={secondaryButton}>
            {t("Download 10 backup codes")}
          </button>
        </div>
      ) : (
        <p className="px-0.5 text-sm text-muted">{on ? t("Backup codes let you in if you lose your phone.") : t("Backup codes let you in if you lose your phone. You’ll get them when you set up an authenticator app.")}</p>
      )}
    </div>
  );
}
