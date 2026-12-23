"use client";

import { Clock } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { endSession, SESSION_ENDED_KEY } from "@/components/marketing/AccountMenu";
import { useT } from "@/components/marketing/LangProvider";
import { primaryButton, secondaryButton } from "@/components/styles";
import { request } from "@/lib/api-client";
import { toast } from "@/lib/toast";

/**
 * `idleRemaining` is the inactivity clock, which activity starts again. `limitRemaining` is the session's overall limit, which only
 * "Stay signed in" extends. (An older API sends only `remaining`, which is then treated as the inactivity clock.)
 */
type Status = { remaining: number; idleRemaining?: number; limitRemaining?: number; warnAt: number; idle: number };

const DEADLINE_KEY = "verbvo-session-deadline";
const LIMIT_KEY = "verbvo-session-limit";
/** Act this long before the API's own clock runs out, while it can still tell whose sessions to end. */
const EARLY_MS = 3_000;
const ENDED_KEY = SESSION_ENDED_KEY;
export const IDLE_NOTICE_KEY = "verbvo-idle-signout";
const ACTIVITY = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"] as const;
/** Tell the API the person is still here at most this often (a quarter of the timeout if that is shorter). */
const TOUCH_EVERY_MS = 60_000;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * Warns people before their session ends (no activity, or its overall limit) with a choice: stay signed in, or sign out.
 * If the countdown runs out, they are signed out on all their devices.
 * Activity is what the person does on the page (clicks, keys, scrolling), not what the page loads in the background.
 * The API keeps the real clock; this reads it, keeps it going while the person is active and shows the countdown.
 * Several tabs share one deadline.
 */
export function SessionGuard({ stay = false }: { stay?: boolean } = {}) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const stayButton = useRef<HTMLButtonElement>(null);
  const deadline = useRef(0);
  /** When the session ends whatever the person does. 0 until the API has said. */
  const limit = useRef(0);
  const warnAt = useRef(300);
  const lastTouch = useRef(0);
  const touchEvery = useRef(TOUCH_EVERY_MS);
  const active = useRef(false);
  const ending = useRef(false);
  const [left, setLeft] = useState<number | null>(null);
  /** Which warning is showing: the inactivity one or the overall time limit. */
  const [kind, setKind] = useState<"idle" | "limit">("idle");

  const adopt = useCallback((status: Status) => {
    deadline.current = Date.now() + (status.idleRemaining ?? status.remaining) * 1000 - EARLY_MS;
    limit.current = status.limitRemaining === undefined ? 0 : Date.now() + status.limitRemaining * 1000 - EARLY_MS;
    warnAt.current = status.warnAt;
    touchEvery.current = Math.min(TOUCH_EVERY_MS, (status.idle * 1000) / 4);
    lastTouch.current = Date.now();
    active.current = false;
    try {
      localStorage.setItem(DEADLINE_KEY, String(deadline.current));
      localStorage.setItem(LIMIT_KEY, String(limit.current));
    } catch {}
  }, []);

  /** The countdown has reached zero, as opposed to the session having been ended some other way. */
  const timedOut = useCallback(() => !!deadline.current && Date.now() >= Math.min(deadline.current, limit.current || Infinity), []);

  const finish = useCallback(async (idle: boolean) => {
    if (ending.current) return;
    ending.current = true;
    // Only a countdown that ran out ends every session. "Sign out", or finding this one already ended, affects this one alone.
    const everywhere = idle && timedOut();
    if (idle) sessionStorage.setItem(IDLE_NOTICE_KEY, "1");
    await request("POST", "auth/logout", { everywhere });
    try {
      localStorage.setItem(ENDED_KEY, String(Date.now()));
    } catch {}
    if (stay) {
      // On the public site the person stays where they are: the menu just goes back to Sign in.
      endSession();
      setLeft(null);
      if (idle) toast.info(t("You were signed out"), t("It’s been a while since you were last active. Sign in again to carry on."));
      return;
    }
    // A full page load, so nothing from the signed-in session stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }, [stay, t, timedOut]);

  const sync = useCallback(
    async (action: "read" | "touch" | "extend") => {
      const read = action === "read";
      const { data, status } = await request<Status>(read ? "GET" : "POST", read ? "auth/session" : `auth/session/${action}`, read ? undefined : {});
      if (data) {
        if (data.remaining <= 0) void finish(true);
        else adopt(data);
      } else if (status === 401) void finish(true);
    },
    [adopt, finish],
  );

  useEffect(() => {
    // The state it may set happens after the request returns, not during this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void sync("read");
    const mark = () => (active.current = true);
    ACTIVITY.forEach((e) => window.addEventListener(e, mark, { passive: true }));

    const timer = setInterval(() => {
      if (!deadline.current || ending.current) return;
      const idleLeft = Math.ceil((deadline.current - Date.now()) / 1000);
      const limitLeft = limit.current ? Math.ceil((limit.current - Date.now()) / 1000) : Infinity;
      if (idleLeft <= 0 || limitLeft <= 0) return void finish(true);
      // The overall limit comes first: activity doesn't move it, so it needs its own warning.
      if (limitLeft <= warnAt.current && limitLeft <= idleLeft) {
        setKind("limit");
        return setLeft(limitLeft);
      }
      if (idleLeft <= warnAt.current) {
        setKind("idle");
        return setLeft(idleLeft);
      }
      setLeft(null);
      if (active.current && Date.now() - lastTouch.current > touchEvery.current) {
        lastTouch.current = Date.now();
        void sync("touch");
      }
    }, 1000);

    // A computer that slept may have gone past the deadline, and other tabs may have moved it.
    // The time is checked before asking the API, so that running out while asleep still counts as running out.
    const visible = () => document.visibilityState === "visible" && void (timedOut() ? finish(true) : sync("read"));
    const storage = (e: StorageEvent) => {
      if (e.key === DEADLINE_KEY && e.newValue) deadline.current = Number(e.newValue);
      if (e.key === LIMIT_KEY && e.newValue) limit.current = Number(e.newValue);
      if (e.key === ENDED_KEY && !ending.current) {
        ending.current = true;
        if (stay) {
          endSession();
          setLeft(null);
        } else {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/login");
        }
      }
    };
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("storage", storage);
    return () => {
      clearInterval(timer);
      ACTIVITY.forEach((e) => window.removeEventListener(e, mark));
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("storage", storage);
    };
  }, [sync, finish, stay, timedOut]);

  const open = left !== null;
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      stayButton.current?.focus(); // The safe choice is the one a stray Enter press picks.
    }
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      role="alertdialog"
      aria-labelledby="session-title"
      aria-describedby="session-text"
      // Staying or leaving is a choice, so Escape and clicking outside don't decide it.
      onCancel={(e) => e.preventDefault()}
      className="confirm m-auto w-[min(92vw,26rem)] rounded-2xl border border-line bg-card p-0 text-ink shadow-[0_24px_64px_rgba(14,17,22,0.28)]"
    >
      <div className="p-6">
        <span className="flex size-11 items-center justify-center rounded-xl bg-gold-tint">
          <Clock size={22} aria-hidden="true" />
        </span>
        <h2 id="session-title" className="mt-4 text-lg">
          {kind === "limit" ? t("Your session has reached its time limit") : t("Your session is about to expire")}
        </h2>
        <p id="session-text" className="mt-2 text-sm leading-normal text-body">
          {kind === "limit"
            ? t("For your security, sessions end after a set time. You’ll be signed out in {time}.", { time: clock(left ?? 0) })
            : t("You’ll be signed out in {time} because you’ve been inactive.", { time: clock(left ?? 0) })}{" "}
          {t("If the time runs out, you’ll be signed out on all your devices.")}
        </p>
        <p className="mt-3 text-center font-display text-4xl font-bold tabular-nums" aria-hidden="true">
          {clock(left ?? 0)}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button type="button" onClick={() => void finish(false)} className={secondaryButton}>
            {t("Sign out")}
          </button>
          <button type="button" ref={stayButton} onClick={() => void sync("extend")} className={primaryButton}>
            {t("Stay signed in")}
          </button>
        </div>
      </div>
    </dialog>
  );
}
