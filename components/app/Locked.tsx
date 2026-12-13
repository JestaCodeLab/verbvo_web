"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { useT } from "@/components/marketing/LangProvider";
import { primaryButton } from "@/components/styles";

/** Shown where a page needs languages first. */
export function LanguagesFirst({ href, what }: { href: string; what: string }) {
  const t = useT();
  return (
    <div className="mx-auto max-w-[460px] rounded-[18px] border border-edge bg-card p-8 text-center shadow-[0_24px_60px_-28px_rgba(11,11,11,0.35)]">
      <span className="mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-gold-tint">
        <Lock size={26} aria-hidden="true" />
      </span>
      <h2 className="mb-2 text-2xl">{t("Set up your languages first")}</h2>
      <p className="mb-5 leading-normal text-body">{what}</p>
      <ul className="mb-5 divide-y divide-line rounded-xl border border-line text-start text-sm">
        <li className="flex items-center gap-2.5 px-3.5 py-3">
          <span className="flex size-[22px] items-center justify-center rounded-full bg-success text-xs font-bold text-white">✓</span>{t("Account and plan ready")}
        </li>
        <li className="flex items-center gap-2.5 px-3.5 py-3">
          <span className="flex size-[22px] items-center justify-center rounded-full bg-gold text-xs font-bold">2</span>
          <b>{t("Choose your languages")}</b>
          <span className="ms-auto text-[13px] text-muted">{t("2 minutes")}</span>
        </li>
        <li className="flex items-center gap-2.5 px-3.5 py-3 text-[#8a8a8a]">
          <span className="flex size-[22px] items-center justify-center rounded-full bg-line text-xs font-bold text-muted">3</span>{t("Review translations")}
        </li>
      </ul>
      <Link href={href} className={`${primaryButton} w-full`}>
        {t("Set up languages")}
      </Link>
    </div>
  );
}
