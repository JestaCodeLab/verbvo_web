"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/components/marketing/LangProvider";

export function SettingsTabs() {
  const t = useT();
  const pathname = usePathname();
  const tabs = [
    ["/dashboard/settings", t("Profile")],
    ["/dashboard/settings/team", t("Team")],
    ["/dashboard/settings/developers", t("Developers")],
    ["/dashboard/settings/billing", t("Billing")],
  ];
  return (
    <nav aria-label={t("Settings")} className="mb-6 flex flex-wrap gap-6 border-b border-edge">
      {tabs.map(([href, label]) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="px-1 py-3 text-sm font-medium text-muted aria-[current=page]:font-semibold aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-3px_0_var(--color-gold)]">
          {label}
        </Link>
      ))}
    </nav>
  );
}
