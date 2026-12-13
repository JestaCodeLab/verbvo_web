"use client";

import { localeOf } from "@/lib/i18n";
import { useState } from "react";
import { mutate } from "swr";
import { useT } from "@/components/marketing/LangProvider";
import { PasswordInput } from "@/components/PasswordInput";
import { card, darkButton, field, secondaryButton } from "@/components/styles";
import { TwoStep } from "@/components/TwoStep";
import { postAuth } from "@/lib/api-client";
import { confirmAction, toast } from "@/lib/toast";

/** Runs an account change and reports how it went with a toast. `done` is "Title" or ["Title", "More detail"]. */
function useRequest() {
  const t = useT();
  const [pending, setPending] = useState(false);

  async function run(path: string, body: object, done: string | [string, string]) {
    setPending(true);
    const error = await postAuth(path, body);
    setPending(false);
    if (error) toast.error(t("That didn’t work"), t(error));
    else if (typeof done === "string") toast.success(t(done));
    else toast.success(t(done[0]), t(done[1]));
    return !error;
  }
  return { pending, run };
}

export type SessionRow = { id: string; label: string; ip: string; createdAt: string; current: boolean };

export function ProfileForms({ name, email, twoStepApp, sessions }: { name: string; email: string; twoStepApp: boolean; sessions: SessionRow[] }) {
  const t = useT();
  const details = useRequest();
  const password = useRequest();
  const others = useRequest();
  const remove = useRequest();
  const [newName, setNewName] = useState(name);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className="flex flex-col gap-5">
        <form
          className={`${card} p-6`}
          onSubmit={async (e) => {
            e.preventDefault();
            if (await details.run("profile", { name: newName.trim() }, "Details saved")) mutate("me");
          }}
        >
          <h2 className="mb-4 text-lg">{t("Personal details")}</h2>
          <label className="block text-sm font-semibold">
            {t("Full name")}
            <input value={newName} onChange={(e) => setNewName(e.target.value)} required autoComplete="name" className={field} />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            {t("Email")}
            <input value={email} readOnly className={`${field} bg-surface text-muted`} />
          </label>
          <button type="submit" disabled={details.pending} className={`${darkButton} mt-5`}>
            {t("Save changes")}
          </button>
        </form>

        <section className={`${card} p-6`}>
          <h2 className="mb-1.5 text-lg">{t("Two-step verification")}</h2>
          <p className="mb-4 text-sm text-body">{t("We ask for a code when you sign in on a new device.")}</p>
          <TwoStep email={email} enabled={twoStepApp} />
        </section>

        <section className={`${card} p-6`}>
          <h2 className="text-lg">{t("Signed-in devices")}</h2>
          <p className="mt-1.5 mb-3 text-sm text-body">{t("You’re asked for an emailed code on devices you haven’t used before.")}</p>
          <ul className="divide-y divide-line">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span>
                  <b>{s.label}</b> · {s.ip}
                  <span className={`block text-[13px] ${s.current ? "font-semibold text-success" : "text-muted"}`}>{s.current ? t("This device") : t("Signed in {date}", { date: new Date(s.createdAt).toLocaleDateString(localeOf(t.lang), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) })}</span>
                </span>
                {!s.current && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!(await confirmAction({ title: t("Sign out this device?"), text: t("{device} will need to sign in again.", { device: s.label }), confirmLabel: t("Sign out"), danger: true }))) return;
                      if (await others.run("sessions/revoke", { id: s.id }, "Device signed out")) mutate("auth/sessions");
                    }}
                    className="font-semibold text-muted hover:text-danger"
                  >
                    {t("Sign out")}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {sessions.length > 1 && (
            <button
              type="button"
              disabled={others.pending}
              onClick={async () => {
                if (!(await confirmAction({ title: t("Sign out of your other sessions?"), text: t("Every other device will need to sign in again."), confirmLabel: t("Sign out"), danger: true }))) return;
                if (await others.run("sessions/revoke-others", {}, "Other devices signed out")) mutate("auth/sessions");
              }}
              className="mt-3 text-sm font-semibold text-gold-deep"
            >
              {t("Sign out of other sessions")}
            </button>
          )}
        </section>
      </div>

      <div className="flex flex-col gap-5">
        <form
          method="post"
          className={`${card} p-6`}
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const data = new FormData(form);
            const ok = await password.run("password", { currentPassword: String(data.get("current")), newPassword: String(data.get("new")) }, ["Password changed", "Your other devices have been signed out."]);
            if (ok) {
              form.reset();
              mutate("auth/sessions");
            }
          }}
        >
          <h2 className="mb-4 text-lg">{t("Password")}</h2>
          <label htmlFor="current" className="text-sm font-semibold">
            {t("Current password")}
          </label>
          <PasswordInput id="current" name="current" required autoComplete="current-password" />
          <label htmlFor="new" className="mt-4 block text-sm font-semibold">
            {t("New password")}
          </label>
          <PasswordInput id="new" name="new" required minLength={10} autoComplete="new-password" />
          <p className="mt-1.5 text-[13px] text-muted">{t("At least 10 characters.")}</p>
          <button type="submit" disabled={password.pending} className={`${darkButton} mt-5`}>
            {t("Change password")}
          </button>
        </form>

        <section className={`${card} border-danger/30 p-6`}>
          <h2 className="mb-2 text-lg text-danger">{t("Delete account")}</h2>
          <p className="mb-4 text-sm leading-normal text-body">{t("Deletes your login, projects, API keys and translations. Cancels your plan. This can’t be undone.")}</p>
          {!confirming ? (
            <button type="button" onClick={() => setConfirming(true)} className="rounded-lg border border-danger px-3.5 py-2.5 text-sm font-semibold text-danger">
              {t("Delete my account")}
            </button>
          ) : (
            <form
              method="post"
              onSubmit={async (e) => {
                e.preventDefault();
                const password = String(new FormData(e.currentTarget).get("password"));
                if (!(await confirmAction({ title: t("Delete your account?"), text: t("Your projects, API keys and translations are deleted for good, and your plan is cancelled."), confirmLabel: t("Delete everything"), danger: true }))) return;
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                if (await remove.run("delete", { password }, "Account deleted")) window.location.assign("/");
              }}
            >
              <label htmlFor="confirm" className="text-sm font-semibold">
                {t("Enter your password to confirm")}
              </label>
              <PasswordInput id="confirm" name="password" required autoComplete="current-password" />
              <div className="mt-4 flex gap-2.5">
                <button type="submit" disabled={remove.pending} className="inline-flex min-h-11 items-center rounded-[10px] bg-danger px-5 text-sm font-semibold text-white disabled:opacity-60">
                  {t("Delete everything")}
                </button>
                <button type="button" onClick={() => setConfirming(false)} className={secondaryButton}>
                  {t("Cancel")}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
