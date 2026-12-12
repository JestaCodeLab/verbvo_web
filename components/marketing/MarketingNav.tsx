"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { primaryButton } from "@/components/styles";

const LINKS = [
  ["/features", "Features"],
  ["/wordpress", "WordPress"],
  ["/developers", "Developers"],
  ["/pricing", "Pricing"],
  ["/contact", "Contact"],
];

export function MarketingNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = LINKS.map(([href, label]) => (
    <Link
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      aria-current={pathname === href ? "page" : undefined}
      className="rounded-lg px-3 py-2.5 font-display text-[15px] font-medium text-[#3a3f47] hover:bg-surface aria-[current=page]:bg-gold-tint aria-[current=page]:font-semibold aria-[current=page]:text-gold-deep"
    >
      {label}
    </Link>
  ));

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden gap-1.5 lg:flex">
          {links}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden px-2 py-3 font-display text-[15px] font-medium sm:block">
            Sign in
          </Link>
          <Link href="/signup" className={`${primaryButton} font-display`}>
            Get started
          </Link>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="flex size-11 items-center justify-center rounded-lg border border-line-strong lg:hidden">
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Main" className="flex flex-col gap-1 border-t border-line px-5 py-3 lg:hidden">
          {links}
          <Link href="/login" className="px-3 py-2.5 font-display text-[15px] font-medium sm:hidden">
            Sign in
          </Link>
        </nav>
      )}
    </header>
  );
}
