"use client";

import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";

/**
 * Shown when Paystack couldn't charge the card for a renewal. The button opens Paystack's own page for changing the card, so no
 * card details ever pass through verbvo.
 */
export function RenewalBanner({ projectId, siteName, until }: { projectId: string; siteName: string; until?: string }) {
  const t = useT();
  const [busy, setBusy] = useState(false);

  async function updateCard() {
    setBusy(true);
    const { error, data } = await api<{ url: string }>("billing/update-card", { projectId });
    if (error || !data?.url) {
      setBusy(false);
      return void toast.error(t("Couldn’t open the card page"), t(error || "Please try again."));
    }
    window.location.assign(data.url);
  }

  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-danger/30 bg-danger/10 px-5 py-4">
      <TriangleAlert size={20} aria-hidden="true" className="shrink-0 text-danger" />
      <p className="min-w-[240px] flex-1 text-sm leading-normal text-ink">
        <b>{t("We couldn’t renew {site}.", { site: siteName })}</b>{" "}
        {until ? t("Your plan keeps working until {date}. Update your card to keep it.", { date: until }) : t("Update your card to keep your plan.")}
      </p>
      <button type="button" onClick={updateCard} disabled={busy} className="rounded-[10px] bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-charcoal active:scale-[0.98] disabled:opacity-60">
        {busy ? t("Opening…") : t("Update card")}
      </button>
    </div>
  );
}
