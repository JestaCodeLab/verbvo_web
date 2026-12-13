"use client";

import { KeyRound, Mail } from "lucide-react";
import { useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { MLink } from "@/components/marketing/MLink";
import { api } from "@/lib/api-client";
import { bubbleShape } from "./Bubble";
import { PasswordInput } from "./PasswordInput";
import { darkButton, field } from "./styles";

export function ForgotPasswordForm() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setPending(true);
    const { error: problem } = await api("auth/password/forgot", { email, lang: t.lang });
    setPending(false);
    if (problem) return setError(t(problem));
    setError("");
    setSent(true);
  }

  if (sent) {
    return (
      <>
        <span
          className={`mb-4 flex size-[52px] items-center justify-center ${bubbleShape} bg-gold-tint`}
        >
          <Mail size={24} aria-hidden="true" />
        </span>
        <h1 className="mb-2 text-[30px]">{t("Check your email")}</h1>
        <p role="status" className="mb-6 text-[15px] leading-normal text-muted">
          {t("If there’s an account for {email}, we sent a reset link. It expires in 30 minutes.", { email: "\u0000" })
            .split("\u0000")
            .flatMap((part, i) => (i === 0 ? [part] : [<b key="email" className="text-ink">{email}</b>, part]))}
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="text-sm font-semibold text-gold-deep"
        >
          {t("Didn’t get it? Send again")}
        </button>
      </>
    );
  }

  return (
    <form onSubmit={submit}>
      <span
        className={`mb-[18px] flex size-[52px] items-center justify-center ${bubbleShape} bg-gold`}
      >
        <KeyRound size={24} aria-hidden="true" />
      </span>
      <h1 className="mb-2 text-[30px]">{t("Reset your password")}</h1>
      <p className="mb-7 text-[15px] leading-normal text-muted">
        {t("Enter the email you signed up with and we’ll send you a link to choose a new password.")}
      </p>
      <label className="text-sm font-semibold">
        {t("Email")}
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={field}
        />
      </label>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={`${darkButton} mt-5 min-h-13 w-full text-base`}
      >
        {pending ? t("Sending…") : t("Send reset link")}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useT();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <>
        <h1 className="mb-2 text-[30px]">{t("Password changed")}</h1>
        <p role="status" className="mb-6 text-[15px] leading-normal text-muted">
          {t("You’ve been signed out everywhere. Sign in with your new password.")}
        </p>
        <MLink href="/login" className={`${darkButton} min-h-13 w-full text-base`}>
          {t("Sign in")}
        </MLink>
      </>
    );
  }

  return (
    <form
      method="post"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const { error: problem } = await api("auth/password/reset", {
          token,
          password: String(new FormData(e.currentTarget).get("password")),
        });
        setPending(false);
        if (problem) return setError(t(problem));
        setDone(true);
      }}
    >
      <h1 className="mb-2 text-[30px]">{t("Choose a new password")}</h1>
      <p className="mb-7 text-[15px] leading-normal text-muted">
        {t("Use at least 10 characters.")}
      </p>
      <label htmlFor="password" className="text-sm font-semibold">
        {t("New password")}
      </label>
      <PasswordInput
        id="password"
        name="password"
        required
        minLength={10}
        autoComplete="new-password"
      />
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={`${darkButton} mt-5 min-h-13 w-full text-base`}
      >
        {pending ? t("Saving…") : t("Change password")}
      </button>
    </form>
  );
}
