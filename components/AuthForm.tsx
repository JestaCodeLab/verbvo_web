"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { MLink } from "@/components/marketing/MLink";
import { api } from "@/lib/api-client";
import { localePath } from "@/lib/i18n";
import { useResetOnLeave } from "@/lib/use-reset-on-leave";
import { toast } from "@/lib/toast";
import { Checkbox } from "./Checkbox";
import { PasswordInput } from "./PasswordInput";
import { field, primaryButton } from "./styles";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const t = useT();
  const [pending, setPending] = useState(false);
  // A new key rebuilds the form, which empties it (and hides a password that was being shown).
  const [formKey, setFormKey] = useState(0);
  useResetOnLeave(() => {
    setFormKey((k) => k + 1);
    setPending(false);
  });
  const signup = mode === "signup";

  // Someone who was signed out for inactivity is told why when they land here.
  useEffect(() => {
    if (signup || !sessionStorage.getItem("verbvo-idle-signout")) return;
    sessionStorage.removeItem("verbvo-idle-signout");
    toast.info(t("You were signed out"), t("It’s been a while since you were last active. Sign in again to carry on."));
  }, [signup, t]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setPending(true);

    const { error: problem, data } = await api<{ next: string; method?: string }>(`auth/${signup ? "signup" : "login"}`, signup ? { name: String(form.get("name")), email, password, acceptTerms: form.get("acceptTerms") === "on", lang: t.lang } : { email, password, remember: false, lang: t.lang });
    if (!problem) {
      // Full page loads, so nothing cached from the signed-out state is reused.
      const to = encodeURIComponent(email);
      // replace(), not assign(), so Back from the code screen doesn't land on this form again.
      window.location.replace(
        localePath(
          t.lang,
          data?.next === "verify-signup" ? `/signup/verify?email=${to}` : data?.next === "verify-login" && data ? `/login/verify?email=${to}&remember=0&method=${data.method === "app" ? "app" : "email"}` : "/dashboard",
        ),
      );
      return;
    }
    toast.error(signup ? t("Couldn’t create your account") : t("Couldn’t sign you in"), t(problem));
    setPending(false);
  }

  return (
    // method="post" keeps the password out of the URL if the form is sent before the script loads.
    <form key={formKey} method="post" onSubmit={onSubmit} className="flex flex-col gap-4">
      {signup && (
        <label className="text-sm font-semibold">
          {t("Full name")}
          <input name="name" required autoComplete="name" className={field} />
        </label>
      )}
      <label className="text-sm font-semibold">
        {signup ? t("Work email") : t("Email")}
        <input name="email" type="email" required autoComplete="email" placeholder={t("you@company.com")} className={field} />
      </label>
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="password" className="text-sm font-semibold">
            {t("Password")}
          </label>
          {!signup && (
            <MLink href="/forgot-password" className="text-[13px] font-semibold text-gold-deep">
              {t("Forgot password?")}
            </MLink>
          )}
        </div>
        <PasswordInput id="password" name="password" required minLength={signup ? 10 : undefined} autoComplete={signup ? "new-password" : "current-password"} />
        {signup && <p className="mt-1.5 text-[13px] text-muted">{t("At least 10 characters.")}</p>}
      </div>
      {signup && (
        <Checkbox name="acceptTerms" required className="items-start text-strong">
          <span className="leading-snug">
            {t("I agree to the")}{" "}
            <MLink href="/terms" target="_blank" rel="noopener" className="font-semibold text-gold-deep underline">
              {t("Terms of Service")}
            </MLink>{" "}
            {t("and")}{" "}
            <MLink href="/privacy" target="_blank" rel="noopener" className="font-semibold text-gold-deep underline">
              {t("Privacy Policy")}
            </MLink>
            .
          </span>
        </Checkbox>
      )}
      <button type="submit" disabled={pending} className={`${primaryButton} mt-2 min-h-13 text-base`}>
        {pending ? t("Please wait…") : signup ? t("Create account") : t("Sign in")}
      </button>
    </form>
  );
}
