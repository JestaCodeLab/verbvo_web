"use client";

import { KeyRound, Mail, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api-client";
import { bubbleShape } from "./Bubble";
import { field, primaryButton, textLink } from "./styles";

type Method = "email" | "app" | "backup";
type Props = {
  mode: "signup" | "login";
  email: string;
  remember: boolean;
  method?: Method;
};

const RESEND_SECONDS = 60;
const mask = (email: string) =>
  email.replace(/^(.).*(@.*)$/, (_, first, domain) => `${first}•••••${domain}`);

/** The code-entry screen: six boxes for an emailed or app code, or one field for a backup code. */
export function CodeForm({
  mode,
  email,
  remember,
  method: start = "email",
}: Props) {
  const signup = mode === "signup";
  // Someone whose first method is the app has one set up, so can use it, email, or a backup code.
  const hasApp = start === "app";
  const [method, setMethod] = useState<Method>(start);
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [backup, setBackup] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [wait, setWait] = useState(start === "app" ? 0 : RESEND_SECONDS);
  const [resent, setResent] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function submit(code: string) {
    setPending(true);
    setError("");
    const { error: problem } = await api(
      signup ? "auth/signup/verify" : "auth/login/verify",
      signup ? { code } : { code, method, remember },
    );
    if (!problem) {
      window.location.assign(signup ? "/welcome" : "/dashboard");
      return;
    }
    setError(problem);
    setPending(false);
    setDigits(Array(6).fill(""));
    setBackup("");
    boxes.current[0]?.focus();
  }

  function change(next: string[]) {
    setDigits(next);
    if (next.every(Boolean)) submit(next.join(""));
  }

  async function resend() {
    setResent(false);
    const { error: problem } = await api("auth/code/resend", { purpose: mode });
    if (problem) return setError(problem);
    setError("");
    setResent(true);
    setWait(RESEND_SECONDS);
  }

  async function useEmail() {
    // Switch the screen straight away; the email follows.
    setMethod("email");
    setDigits(Array(6).fill(""));
    setError("");
    await resend();
  }

  const [Icon, title, text] = signup
    ? [
        Mail,
        "Almost there",
        <>
          We sent a 6-digit code to <b className="text-ink">{email}</b>. Enter
          it to finish creating your account.
        </>,
      ]
    : method === "email"
      ? [
          Mail,
          "Check your email",
          <>
            For your security, we sent a 6-digit sign-in code to{" "}
            <b className="text-ink">{mask(email)}</b>.
          </>,
        ]
      : method === "app"
        ? [
            Smartphone,
            "Enter your app code",
            <>
              Open your authenticator app (Google Authenticator, Microsoft
              Authenticator, 1Password…) and enter the 6-digit code for{" "}
              <b className="text-ink">verbvo</b>.
            </>,
          ]
        : [
            KeyRound,
            "Use a backup code",
            <>
              Enter one of the backup codes you saved when you set up two-step
              verification. Each works once.
            </>,
          ];

  return (
    <div>
      <span
        className={`mb-5 flex size-[52px] items-center justify-center ${bubbleShape} bg-gold-tint`}
      >
        <Icon size={24} aria-hidden="true" />
      </span>
      <h1 className="text-[34px]">{title}</h1>
      <p className="mt-2 mb-6 text-[15px] leading-normal text-muted">{text}</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (method === "backup" ? backup.trim() : digits.every(Boolean))
            submit(method === "backup" ? backup.trim() : digits.join(""));
        }}
      >
        {method === "backup" ? (
          <input
            aria-label="Backup code"
            value={backup}
            onChange={(e) => setBackup(e.target.value)}
            autoFocus
            autoComplete="off"
            placeholder="xxxxx-xxxxx"
            className={`${field} mt-0 mb-5 font-mono tracking-wider`}
          />
        ) : (
          <>
            <div
              role="group"
              aria-label="6-digit code"
              className="mb-2 flex gap-2.5"
            >
              {digits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    boxes.current[i] = el;
                  }}
                  aria-label={`Digit ${i + 1}`}
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  autoFocus={i === 0}
                  maxLength={1}
                  value={digit}
                  disabled={pending}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(-1);
                    change(digits.map((d, j) => (j === i ? value : d)));
                    if (value) boxes.current[i + 1]?.focus();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !digits[i])
                      boxes.current[i - 1]?.focus();
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData
                      .getData("text")
                      .replace(/\D/g, "")
                      .slice(0, 6);
                    if (!pasted) return;
                    e.preventDefault();
                    change(
                      Array.from({ length: 6 }, (_, j) => pasted[j] ?? ""),
                    );
                    boxes.current[Math.min(pasted.length, 5)]?.focus();
                  }}
                  className="h-16 w-full min-w-0 max-w-14 rounded-xl border border-line-strong bg-white text-center font-display text-[26px] font-bold focus:border-2 focus:border-ink"
                />
              ))}
            </div>
            <p className="mb-5 text-[13px] text-muted">
              {signup
                ? "The code expires in 10 minutes."
                : method === "app"
                  ? "Codes refresh every 30 seconds."
                  : "Didn’t arrive? Check spam, or wait a minute before resending."}
            </p>
          </>
        )}
        {error && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {error}
          </p>
        )}
        {resent && !error && (
          <p role="status" className="mb-4 text-sm text-success">
            We sent a new code.
          </p>
        )}
        <button
          type="submit"
          disabled={
            pending ||
            (method === "backup" ? !backup.trim() : !digits.every(Boolean))
          }
          className={`${primaryButton} min-h-13 w-full text-base`}
        >
          {pending
            ? "Checking…"
            : signup
              ? "Verify and continue"
              : "Verify and sign in"}
        </button>
      </form>

      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
        {method === "email" ? (
          <button
            type="button"
            disabled={wait > 0}
            onClick={resend}
            className={`${textLink} disabled:text-muted disabled:no-underline`}
          >
            {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
          </button>
        ) : (
          <span />
        )}
        {!signup && hasApp && method !== "app" && (
          <button
            type="button"
            onClick={() => {
              setMethod("app");
              setError("");
            }}
            className={textLink}
          >
            Use authenticator app instead
          </button>
        )}
        {!signup && method === "app" && (
          <button type="button" onClick={useEmail} className={textLink}>
            Send a code to my email instead
          </button>
        )}
      </div>
      <p className="mt-6 border-t border-[#e2e2db] pt-4 text-[13px] leading-normal text-muted">
        {!signup && hasApp && method !== "backup" ? (
          <>
            Can’t get a code?{" "}
            <button
              type="button"
              onClick={() => {
                setMethod("backup");
                setError("");
              }}
              className="font-semibold text-gold-deep"
            >
              Use a backup code
            </button>
            {" · "}
          </>
        ) : null}
        <a
          href={signup ? "/signup" : "/login"}
          className="font-semibold text-gold-deep"
        >
          {signup ? "Wrong email? Change it" : "Back to sign in"}
        </a>
      </p>
    </div>
  );
}
