"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { PasswordInput } from "./PasswordInput";
import { Checkbox } from "./Checkbox";
import { field, primaryButton } from "./styles";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const signup = mode === "signup";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setError("");
    setPending(true);

    const { error: problem, data } = await api<{ next: string; method?: string }>(`auth/${signup ? "signup" : "login"}`, signup ? { name: String(form.get("name")), email, password } : { email, password, remember: form.get("remember") === "on" });
    if (!problem) {
      // Full page loads, so nothing cached from the signed-out state is reused.
      const to = encodeURIComponent(email);
      window.location.assign(
        data?.next === "verify-signup" ? `/signup/verify?email=${to}` : data?.next === "verify-login" && data ? `/login/verify?email=${to}&remember=${form.get("remember") === "on" ? 1 : 0}&method=${data.method === "app" ? "app" : "email"}` : "/dashboard",
      );
      return;
    }
    setError(problem);
    setPending(false);
  }

  return (
    // method="post" keeps the password out of the URL if the form is sent before the script loads.
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-4">
      {signup && (
        <label className="text-sm font-semibold">
          Full name
          <input name="name" required autoComplete="name" className={field} />
        </label>
      )}
      <label className="text-sm font-semibold">
        {signup ? "Work email" : "Email"}
        <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={field} />
      </label>
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="password" className="text-sm font-semibold">
            Password
          </label>
          {!signup && (
            <Link href="/forgot-password" className="text-[13px] font-semibold text-gold-deep">
              Forgot password?
            </Link>
          )}
        </div>
        <PasswordInput id="password" name="password" required minLength={signup ? 10 : undefined} autoComplete={signup ? "new-password" : "current-password"} />
        {signup && <p className="mt-1.5 text-[13px] text-muted">At least 10 characters.</p>}
      </div>
      {!signup && (
        <Checkbox name="remember" defaultChecked className="text-[#3a3f47]">
          Keep me signed in for 30 days
        </Checkbox>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${primaryButton} mt-2 min-h-13 text-base`}>
        {pending ? "Please wait…" : signup ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}
