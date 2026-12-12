"use client";

import { Mail, Smartphone } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api-client";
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
  const [on, setOn] = useState(enabled);
  const [stage, setStage] = useState<"idle" | "setup" | "codes" | "password">("idle");
  const [setup, setSetup] = useState<{ qr: string; key: string }>();
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [password, setPassword] = useState("");
  const [action, setAction] = useState<"disable" | "backup-codes">("disable");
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
    if (problem || !data) return setError(problem);
    setError("");
    setSetup(data);
    setStage("setup");
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const { error: problem, data } = await api<{ backupCodes: string[] }>("auth/2fa/enable", { code });
    setPending(false);
    if (problem || !data) return setError(problem);
    setError("");
    setCodes(data.backupCodes);
    setStage("codes");
    done(true);
  }

  async function confirmPassword(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const { error: problem, data } = await api<{ backupCodes?: string[] }>(`auth/2fa/${action}`, { password });
    setPending(false);
    if (problem) return setError(problem);
    setError("");
    setPassword("");
    if (action === "disable") {
      setStage("idle");
      return done(false);
    }
    setCodes(data?.backupCodes ?? []);
    setStage("codes");
  }

  const ask = (next: "disable" | "backup-codes") => {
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
            <b className="text-base">Email codes</b>
            <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold">{on ? "Backup" : "Default"}</span>
          </p>
          <p className="mt-0.5 text-sm break-words text-muted">
            Sent to {email} · <span className="font-semibold text-success">Verified ✓</span>
          </p>
        </div>
        <span className="rounded-lg bg-success-tint px-2.5 py-1.5 text-[13px] font-bold text-success">On</span>
      </div>

      <div className={`rounded-[14px] border bg-white px-5 py-5 ${on || stage !== "idle" ? "border-2 border-ink" : "border-[#e2e2db]"}`}>
        <div className="flex items-center gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f1f1ec]">
            <Smartphone size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2">
              <b className="text-base">Authenticator app</b>
              <span className="rounded-full bg-gold-tint px-2 py-0.5 text-[11px] font-bold text-gold-deep">More secure</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">Google Authenticator, Microsoft Authenticator, 1Password and others. Works offline.</p>
          </div>
          {on ? (
            <span className="rounded-[10px] bg-success-tint px-3.5 py-2.5 text-sm font-semibold text-success">On</span>
          ) : stage === "setup" ? (
            <button type="button" onClick={() => setStage("idle")} className={secondaryButton}>
              Cancel
            </button>
          ) : (
            <button type="button" disabled={pending} onClick={start} className="min-h-11 rounded-[10px] bg-gold px-3.5 text-sm font-semibold disabled:opacity-60">
              Set up
            </button>
          )}
        </div>

        {stage === "setup" && setup && (
          <form onSubmit={confirm} className="mt-5 flex flex-wrap gap-6 border-t border-line pt-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qr} alt="QR code for your authenticator app" width={168} height={168} className="size-[168px] shrink-0 rounded-xl border border-[#e2e2db] p-2.5" />
            <div className="min-w-60 flex-1 text-sm leading-normal text-[#3a3f47]">
              <ol className="mb-3 list-decimal pl-[18px]">
                <li>Scan this code with your app.</li>
                <li>
                  Or enter this key: <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[13px] break-all">{setup.key}</code>
                </li>
                <li>Type the 6-digit code it shows.</li>
              </ol>
              <div className="flex gap-2.5">
                <input aria-label="6-digit code from your app" inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="123 456" value={code} onChange={(e) => setCode(e.target.value)} className="w-36 rounded-[10px] border border-line-strong px-3 py-2.5 font-display text-base font-semibold tracking-[0.12em]" />
                <button type="submit" disabled={pending || code.replace(/\D/g, "").length !== 6} className="min-h-11 rounded-[10px] bg-ink px-4 text-sm font-semibold text-white disabled:opacity-60">
                  Verify
                </button>
              </div>
            </div>
          </form>
        )}

        {stage === "codes" && (
          <div className="mt-4 rounded-[10px] bg-success-tint px-3.5 py-3 text-sm text-success">
            <p className="font-semibold">Authenticator connected. We’ll ask for your app code first, and email stays as a backup.</p>
          </div>
        )}

        {on && stage === "idle" && (
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <button type="button" onClick={() => ask("backup-codes")} className="text-gold-deep">
              Get new backup codes
            </button>
            <button type="button" onClick={() => ask("disable")} className="text-danger">
              Turn off
            </button>
          </div>
        )}

        {stage === "password" && (
          <form onSubmit={confirmPassword} className="mt-4 border-t border-line pt-4">
            <label htmlFor="twostep-password" className="text-sm font-semibold">
              Enter your password to {action === "disable" ? "turn off the authenticator app" : "get new backup codes"}
            </label>
            <PasswordInput id="twostep-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            <div className="mt-3 flex gap-2.5">
              <button type="submit" disabled={pending} className="min-h-11 rounded-[10px] bg-ink px-4 text-sm font-semibold text-white disabled:opacity-60">
                Continue
              </button>
              <button type="button" onClick={() => setStage("idle")} className={secondaryButton}>
                Cancel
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
        <div className="rounded-[14px] border border-[#e2e2db] bg-white p-5">
          <p className="mb-1 font-semibold">Your backup codes</p>
          <p className="mb-3 text-sm text-body">Each works once, if you lose your phone. They won’t be shown again.</p>
          <ul className="mb-4 grid grid-cols-2 gap-2 font-mono text-sm">
            {codes.map((c) => (
              <li key={c} className="rounded-lg bg-surface px-3 py-2">
                {c}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => downloadCodes(codes)} className={secondaryButton}>
            Download 10 backup codes
          </button>
        </div>
      ) : (
        <p className="px-0.5 text-sm text-muted">Backup codes let you in if you lose your phone{on ? "." : ". You’ll get them when you set up an authenticator app."}</p>
      )}
    </div>
  );
}
