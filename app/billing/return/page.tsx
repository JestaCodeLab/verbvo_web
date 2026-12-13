"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { Loading } from "@/components/Loading";
import { useT } from "@/components/marketing/LangProvider";
import { api } from "@/lib/api-client";

export default function BillingReturnPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Confirm />
    </Suspense>
  );
}

/** Where Paystack sends people back to. The API checks the payment with Paystack; the address isn't trusted. */
function Confirm() {
  const t = useT();
  const router = useRouter();
  const query = useSearchParams();
  const started = useRef(false);
  const reference = (query.get("reference") ?? query.get("trxref") ?? "").slice(0, 100);
  const base = query.get("to") === "welcome" ? "/welcome" : "/dashboard/settings/billing";

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const named = (query.get("project") ?? "").slice(0, 40);
    api<{ ok: boolean; projectId?: string }>("billing/confirm", { reference }).then(({ data, status }) => {
      if (status === 401) return router.replace("/login");
      const project = data?.projectId ?? named;
      router.replace(`${base}?${data?.ok ? "paid" : "failed"}=1${project ? `&project=${project}` : ""}`);
    });
  }, [reference, base, router, query]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-10 text-center">
      <Loading />
      <p className="text-sm text-muted">{t("Confirming your payment…")}</p>
    </div>
  );
}
