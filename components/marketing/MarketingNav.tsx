"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/marketing/LanguageSwitcher";
import { useLocalePath, useT } from "@/components/marketing/LangProvider";
import { MLink } from "@/components/marketing/MLink";
import { ThemeToggle } from "@/components/marketing/ThemeToggle";
import { primaryButton } from "@/components/styles";
import { splitPath } from "@/lib/i18n";

export function MarketingNav() {
  const t = useT();
  const to = useLocalePath();
  const { path } = splitPath(usePathname());
  const [open, setOpen] = useState(false);

  const links = [
    ["/features", t("Features")],
    ["/wordpress", "WordPress"],
    ["/developers", t("Developers")],
    ["/pricing", t("Pricing")],
    ["/contact", t("Contact")],
  ].map(([href, label]) => (
    <MLink
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      aria-current={path === href ? "page" : undefined}
      className="rounded-lg px-3 py-2.5 font-display text-[15px] font-medium text-strong hover:bg-surface aria-[current=page]:bg-gold-tint aria-[current=page]:font-semibold aria-[current=page]:text-gold-deep"
    >
      {label}
    </MLink>
  ));

  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Logo href={to("/")} />
        <nav aria-label={t("Main")} className="hidden gap-1.5 lg:flex">
          {links}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <MLink href="/login" className="hidden px-2 py-3 font-display text-[15px] font-medium sm:block">
            {t("Sign in")}
          </MLink>
          <MLink href="/signup" className={`${primaryButton} font-display`}>
            {t("Get started")}
          </MLink>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t("Menu")} className="flex size-11 items-center justify-center rounded-lg border border-line-strong lg:hidden">
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label={t("Main")} className="flex flex-col gap-1 border-t border-line px-5 py-3 lg:hidden">
          {links}
          <MLink href="/login" className="px-3 py-2.5 font-display text-[15px] font-medium sm:hidden">
            {t("Sign in")}
          </MLink>
        </nav>
      )}
    </header>
  );
}
