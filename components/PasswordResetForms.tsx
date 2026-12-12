"use client";

import { KeyRound, Mail } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { bubbleShape } from "./Bubble";
import { PasswordInput } from "./PasswordInput";
import { darkButton, field } from "./styles";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setPending(true);
    const { error: problem } = await api("auth/password/forgot", { email });
    setPending(false);
    if (problem) return setError(problem);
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
        <h1 className="mb-2 text-[30px]">Check your email</h1>
        <p role="status" className="mb-6 text-[15px] leading-normal text-muted">
          If there’s an account for <b className="text-ink">{email}</b>, we sent
          a reset link. It expires in 30 minutes.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="text-sm font-semibold text-gold-deep"
        >
          Didn’t get it? Send again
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
      <h1 className="mb-2 text-[30px]">Reset your password</h1>
      <p className="mb-7 text-[15px] leading-normal text-muted">
        Enter the email you signed up with and we’ll send you a link to choose a
        new password.
      </p>
      <label className="text-sm font-semibold">
        Email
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
        {pending ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <>
        <h1 className="mb-2 text-[30px]">Password changed</h1>
        <p role="status" className="mb-6 text-[15px] leading-normal text-muted">
          You’ve been signed out everywhere. Sign in with your new password.
        </p>
        <a href="/login" className={`${darkButton} min-h-13 w-full text-base`}>
          Sign in
        </a>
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
        if (problem) return setError(problem);
        setDone(true);
      }}
    >
      <h1 className="mb-2 text-[30px]">Choose a new password</h1>
      <p className="mb-7 text-[15px] leading-normal text-muted">
        Use at least 10 characters.
      </p>
      <label htmlFor="password" className="text-sm font-semibold">
        New password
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
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
