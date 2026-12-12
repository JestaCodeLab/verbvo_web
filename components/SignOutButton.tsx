"use client";

import { LogOut } from "lucide-react";
import { postAuth } from "@/lib/api-client";

export function SignOutButton() {
  async function signOut() {
    await postAuth("logout");
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <button type="button" onClick={signOut} className="flex items-center gap-1.5 text-sm text-muted hover:text-ink">
      <LogOut size={16} aria-hidden="true" />
      Sign out
    </button>
  );
}
