"use client";

import { useT } from "@/components/marketing/LangProvider";

/** The copyright line at the bottom of the sign-in, sign-up and password pages. */
export function AuthFooter() {
  const t = useT();
  return <p className="relative px-5 pb-6 text-center text-[13px] text-muted">© 2026 Verbvo. {t("All rights reserved.")}</p>;
}
