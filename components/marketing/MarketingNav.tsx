"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { IntegrationsLinks, IntegrationsMenu } from "@/components/marketing/IntegrationsMenu";
import { useLocalePath, useT } from "@/components/marketing/LangProvider";
import { MLink } from "@/components/marketing/MLink";
import { SessionGuard } from "@/components/app/SessionGuard";
import { AccountMenu, signOut, useSession } from "@/components/marketing/AccountMenu";
import { LanguageSwitcher } from "@/components/marketing/LanguageSwitcher";
import { ThemeToggle } from "@/components/marketing/ThemeToggle";
import { primaryButton, secondaryButton } from "@/components/styles";
import { splitPath } from "@/lib/i18n";

export function MarketingNav() {
  const t = useT();
  const to = useLocalePath();
  const session = useSession();
  const { path } = splitPath(usePathname());
  const [open, setOpen] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  // The phone menu covers the whole screen: stop the page behind it scrolling, and let Esc close it.
  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const link = (href: string, label: string, big = false, step = 0) => (
    <MLink
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      aria-current={path === href ? "page" : undefined}
      style={big ? ({ "--i": step } as React.CSSProperties) : undefined}
      className={`rounded-lg px-3 font-display font-medium text-strong hover:bg-surface aria-[current=page]:bg-gold-tint aria-[current=page]:font-semibold aria-[current=page]:text-gold-deep ${big ? "drawer-item py-3.5 text-[18px]" : "py-2.5 text-[15px]"}`}
    >
      {label}
    </MLink>
  );
  const product = (big = false) => link("/features", t("Product"), big, 0);
  const rest = (big = false) => [link("/pricing", t("Pricing"), big, 3), link("/contact", t("Contact"), big, 4)];

  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Logo href={to("/")} />
        <nav aria-label={t("Main")} className="hidden items-center gap-1.5 lg:flex">
          {product()}
          <IntegrationsMenu />
          {rest()}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          {session ? (
            <>
              <AccountMenu user={session} />
              {/* A signed-in visitor on the public site is covered by the same inactivity timeout and warning. */}
              <SessionGuard stay />
            </>
          ) : (
            // Hidden (not removed) until we know who is here, so the buttons don't jump when the account menu replaces them.
            <div className={`flex items-center gap-1.5 sm:gap-2 ${session === undefined ? "invisible" : ""}`}>
              <MLink href="/login" className="hidden px-2 py-3 font-display text-[15px] font-medium sm:block">
                {t("Sign in")}
              </MLink>
              <MLink href="/signup" className={`${primaryButton} font-display whitespace-nowrap max-sm:hidden`}>
                {t("Get started")}
              </MLink>
            </div>
          )}
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t("Menu")} className="flex size-11 items-center justify-center rounded-lg border border-line-strong lg:hidden">
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={t("Menu")} className="drawer-in fixed inset-0 z-50 flex flex-col bg-card lg:hidden">
          <div className="flex items-center justify-end border-b border-line px-5 py-4">
            <button ref={closeButton} type="button" onClick={() => setOpen(false)} aria-label={t("Close menu")} className="flex size-11 items-center justify-center rounded-lg border border-line-strong">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label={t("Main")} className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-4">
            {product(true)}
            <IntegrationsLinks onNavigate={() => setOpen(false)} />
            {rest(true)}
          </nav>
          <div className="grid gap-3 border-t border-line p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:grid-cols-2">
            {session ? (
              <>
                <button type="button" onClick={() => signOut(t)} className={`${secondaryButton} min-h-12 font-display text-base`}>
                  {t("Sign out")}
                </button>
                <Link href="/dashboard" onClick={() => setOpen(false)} className={`${primaryButton} min-h-12 font-display text-base`}>
                  {t("Dashboard")}
                </Link>
              </>
            ) : (
              <>
                <MLink href="/login" onClick={() => setOpen(false)} className={`${secondaryButton} min-h-12 font-display text-base`}>
                  {t("Sign in")}
                </MLink>
                <MLink href="/signup" onClick={() => setOpen(false)} className={`${primaryButton} min-h-12 font-display text-base`}>
                  {t("Get started")}
                </MLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
