"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { postAuth, request } from "@/lib/api-client";
import type { Me } from "@/lib/types";
import { confirmAction } from "@/lib/toast";

export type Session = { name: string; email: string };

/** Written when a session ends, so other open tabs find out straight away. */
export const SESSION_ENDED_KEY = "verbvo-session-ended";

// Remembered between pages, so the menu doesn't blink in again on every navigation.
let known: Session | null | undefined;
const listeners = new Set<(session: Session | null) => void>();

/**
 * The session is over (signed out here or in another tab, or timed out): every menu on the page goes back to Sign in
 * and Get started at once, without waiting for a reload.
 */
export function endSession() {
  known = null;
  listeners.forEach((listener) => listener(null));
}

/** Who is signed in on the marketing site: undefined while we find out, null for a visitor, or the person. */
export function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(known);
  useEffect(() => {
    let current = true;
    async function check() {
      // The cheap question first: a visitor costs one request, and no failed sign-in.
      const state = await request<{ state: string }>("GET", "auth/state");
      let who: Session | null = null;
      if (state.data?.state === "signed-in") {
        const me = await request<Me>("GET", "me");
        if (me.data) who = { name: me.data.user.name, email: me.data.user.email };
      }
      known = who;
      if (current) setSession(who);
    }
    void check();

    listeners.add(setSession);
    // Another tab signed out or timed out.
    const storage = (e: StorageEvent) => e.key === SESSION_ENDED_KEY && e.newValue && endSession();
    // Back on this tab after a while (or a sleeping computer): is the session still there?
    const visible = () => document.visibilityState === "visible" && known && void check();
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", visible);
    return () => {
      current = false;
      listeners.delete(setSession);
      window.removeEventListener("storage", storage);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  return session;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/** Ends the session after asking, then reloads so the page shows the signed-out site. */
export async function signOut(t: ReturnType<typeof useT>) {
  if (!(await confirmAction({ title: t("Sign out of Verbvo?"), text: t("You’ll need to sign in again to get back into your account."), confirmLabel: t("Sign out"), danger: true }))) return;
  await postAuth("logout");
  try {
    localStorage.setItem(SESSION_ENDED_KEY, String(Date.now()));
  } catch {}
  endSession();
  window.location.reload();
}

/** The signed-in person's menu in the marketing navbar: their account, and a way out. */
export function AccountMenu({ user }: { user: Session }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const item = "block rounded-lg px-3 py-2.5 text-sm hover:bg-surface";
  return (
    <div ref={root} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-controls={listId} aria-label={t("Account menu")} onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-2.5 rounded-full py-1 pe-2.5 ps-1 hover:bg-surface">
        <span className="flex size-[34px] items-center justify-center rounded-full bg-gold text-[13px] font-bold text-brand">{initials(user.name)}</span>
        <span className="font-display text-[15px] font-medium max-sm:hidden">{user.name.split(" ")[0]}</span>
        <ChevronDown size={14} aria-hidden="true" className={`text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={listId} role="menu" className="menu-pop absolute end-0 z-40 mt-2 w-[260px] rounded-xl border border-line bg-card p-1.5 shadow-[0_16px_40px_rgba(14,17,22,0.18)]" onClick={(e) => (e.target as HTMLElement).closest("a, button") && setOpen(false)}>
          <div className="flex items-center gap-3 p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-brand">{initials(user.name)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-[13px] text-muted">{user.email}</p>
            </div>
          </div>
          <div className="my-1 border-t border-hair" />
          <Link role="menuitem" href="/dashboard" className={item}>
            {t("Dashboard")}
          </Link>
          <Link role="menuitem" href="/dashboard/settings" className={item}>
            {t("Your profile")}
          </Link>
          <Link role="menuitem" href="/dashboard/settings/billing" className={item}>
            {t("Plan & billing")}
          </Link>
          <div className="my-1 border-t border-hair" />
          <button type="button" role="menuitem" onClick={() => signOut(t)} className={`${item} w-full text-start font-semibold text-danger`}>
            {t("Sign out")}
          </button>
        </div>
      )}
    </div>
  );
}
