"use client";

import { LogOut } from "lucide-react";
import { useT } from "@/components/marketing/LangProvider";
import { postAuth } from "@/lib/api-client";
import { confirmAction } from "@/lib/toast";

export function SignOutButton() {
  const t = useT();
  async function signOut() {
    if (!(await confirmAction({ title: t("Sign out of Verbvo?"), text: t("You’ll need to sign in again to get back into your account."), confirmLabel: t("Sign out"), danger: true }))) return;
    await postAuth("logout");
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <button type="button" onClick={signOut} className="flex items-center gap-1.5 text-sm text-muted hover:text-ink">
      <LogOut size={16} aria-hidden="true" />
      {t("Sign out")}
    </button>
  );
}
