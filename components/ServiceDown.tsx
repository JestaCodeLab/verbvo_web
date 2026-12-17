"use client";

import { WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { Bubble } from "@/components/Bubble";
import { Wordmark } from "@/components/Logo";
import { useT } from "@/components/marketing/LangProvider";
import { primaryButton } from "@/components/styles";

const RETRY_SECONDS = 20;

/**
 * Shown instead of the app when verbvo can't be reached (the API is down, or the person is offline). It tries again by itself every
 * 20 seconds and has a button to try now, so people don't have to keep refreshing.
 */
export function ServiceDown({ onRetry }: { onRetry: () => void | Promise<unknown> }) {
  const t = useT();
  const [left, setLeft] = useState(RETRY_SECONDS);
  const [trying, setTrying] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  async function retry() {
    setTrying(true);
    await onRetry();
    setTrying(false);
    setLeft(RETRY_SECONDS);
  }

  useEffect(() => {
    const timer = setInterval(() => setLeft((n) => n - 1), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (left <= 0 && !trying) void retry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  return (
    <main role="alert" className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-page px-6 py-16 text-center">
      <Bubble size={520} opacity={0.14} className="absolute -right-40 -bottom-40" />
      <Bubble size={260} solid opacity={0.12} className="absolute -top-16 -left-16" />
      <div className="relative flex max-w-lg flex-col items-center">
        <Wordmark height={30} className="text-ink" />
        <span className="mt-12 mb-6 flex size-14 items-center justify-center rounded-2xl bg-ink text-gold">
          <WifiOff size={26} aria-hidden="true" />
        </span>
        <h1 className="text-3xl text-balance">{offline ? t("You’re offline") : t("We can’t reach verbvo right now")}</h1>
        <p className="mt-3 text-[17px] leading-normal text-body">
          {offline ? t("Check your internet connection. We’ll reconnect as soon as it’s back.") : t("This is usually brief. We’ll keep trying, or you can try now.")}
        </p>
        <button type="button" onClick={() => void retry()} disabled={trying} className={`${primaryButton} mt-8 min-w-44`}>
          {trying ? t("Trying…") : t("Try again")}
        </button>
        <p className="mt-4 text-sm text-muted" aria-live="off">
          {trying ? "" : t("Trying again in {n}s", { n: Math.max(left, 0) })}
        </p>
      </div>
    </main>
  );
}
