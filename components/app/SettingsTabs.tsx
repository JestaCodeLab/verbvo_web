"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/dashboard/settings", "Profile"],
  ["/dashboard/settings/team", "Team"],
  ["/dashboard/settings/developers", "Developers"],
  ["/dashboard/settings/billing", "Billing"],
];

export function SettingsTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Settings" className="mb-6 flex flex-wrap gap-6 border-b border-[#e2e2db]">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="px-1 py-3 text-sm font-medium text-muted aria-[current=page]:font-semibold aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_0_-3px_0_var(--color-gold)]">
          {label}
        </Link>
      ))}
    </nav>
  );
}
