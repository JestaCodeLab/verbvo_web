"use client";

import { useEffect, useState } from "react";
import { AuthCorner } from "@/components/AuthCorner";
import { Loading } from "@/components/Loading";
import { useLang } from "@/components/marketing/LangProvider";
import { request } from "@/lib/api-client";
import { localePath } from "@/lib/i18n";

type AuthState = { state: "signed-in" | "signed-out" | "verify-signup" | "verify-login"; email?: string; method?: string };

/**
 * Keeps people on the screen that matches where they are in signing in. The API knows (from its cookies, which this
 * site can't read), so this asks it before showing anything:
 *
 *   signed-out  → sign-in, sign-up and password pages. Someone already signed in goes to the dashboard, and someone
 *                 half-way through verifying an email goes back to the code screen instead of starting over.
 *                 (`allowPending` is for the password pages, which anyone may open, signed in or not.)
 *   verify-signup, verify-login → the code screens. Without a pending sign-up or sign-in there's nothing to verify.
 *
 * It asks again when the page comes back from the back/forward cache and when the tab regains focus, so the Back
 * button can't bring up a stale form. (Real protection stays on the API; this is so people land in the right place.)
 */
export function AuthGate({ need, allowPending = false, children }: { need: "signed-out" | "verify-signup" | "verify-login"; allowPending?: boolean; children: React.ReactNode }) {
  const lang = useLang();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let alive = true;
    const go = (path: string) => window.location.replace(localePath(lang, path));

    async function check() {
      const { data } = await request<AuthState>("GET", "auth/state");
      if (!alive) return;
      // If the API can't be reached there's nothing to decide with; it still refuses anything not allowed.
      const state = data?.state;
      const to = encodeURIComponent(data?.email ?? "");
      const signup = `/signup/verify${data?.email ? `?email=${to}` : ""}`;
      const login = `/login/verify?email=${to}&remember=1&method=${data?.method === "app" ? "app" : "email"}`;

      if (state === "signed-in" && !allowPending) return go("/dashboard");
      if (need === "signed-out" && !allowPending) {
        if (state === "verify-signup") return go(signup);
        if (state === "verify-login") return go(login);
      }
      if (need === "verify-signup" && state && state !== "verify-signup") return go(state === "verify-login" ? login : "/signup");
      if (need === "verify-login" && state && state !== "verify-login") return go(state === "verify-signup" ? signup : "/login");
      setOk(true);
    }

    check();
    const again = (e: PageTransitionEvent) => {
      if (e.persisted) {
        setOk(false);
        check();
      }
    };
    const visible = () => document.visibilityState === "visible" && check();
    window.addEventListener("pageshow", again);
    document.addEventListener("visibilitychange", visible);
    return () => {
      alive = false;
      window.removeEventListener("pageshow", again);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [need, allowPending, lang]);

  // The language choice is there while the check runs too.
  return ok ? (
    children
  ) : (
    <>
      <AuthCorner />
      <Loading />
    </>
  );
}
