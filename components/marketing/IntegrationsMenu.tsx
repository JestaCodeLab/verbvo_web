"use client";

import { ChevronDown, Code2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useT } from "@/components/marketing/LangProvider";
import { MLink } from "@/components/marketing/MLink";
import { BRAND_LOGOS } from "@/lib/brand-logos";
import { splitPath } from "@/lib/i18n";

const WORDPRESS = BRAND_LOGOS.find((b) => b.name === "WordPress")!;

/** The integrations Verbvo has so far. Add Shopify, Webflow and the rest here as they are built. */
function useItems() {
  const t = useT();
  return [
    {
      href: "/wordpress",
      title: "WordPress",
      text: t("Plugin available"),
      blurb: t("Install the plugin, choose your languages and you’re live. Posts, pages, menus, products and checkout are all translated, and kept up to date as you publish."),
      cta: t("Learn more →"),
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill={WORDPRESS.color} className="size-6">
          <path d={WORDPRESS.path} />
        </svg>
      ),
      preview: (
        <div className="rounded-xl border border-line bg-surface p-4 text-[13px]">
          <p className="mb-3 border-s-4 border-success bg-card px-3 py-2">
            <b>{t("Connected")}</b> · {t("{n} languages live", { n: 5 })}
          </p>
          {[[t("French"), "100%"], [t("Spanish"), "100%"], [t("German"), "98%"]].map(([lang, done]) => (
            <p key={lang} className="flex justify-between py-1">
              <span>{lang}</span>
              <b className="text-success">{done}</b>
            </p>
          ))}
        </div>
      ),
    },
    {
      href: "/developers",
      title: t("Custom"),
      text: t("Script tag, SDK & REST API"),
      blurb: t("Add one script tag, call one function from your server, or use the REST API. Translations are cached, and your original text shows if anything goes wrong."),
      cta: t("Read the docs"),
      icon: <Code2 size={24} aria-hidden="true" />,
      preview: (
        <div className="rounded-xl border border-night-line bg-night p-4 font-mono text-[12.5px] leading-6 text-[#d7dbe2]">
          <p>await verbvo.translate(</p>
          <p className="ps-4">&quot;Add to cart&quot;, &quot;fr&quot;</p>
          <p>);</p>
          <p className="mt-1 text-gold">→ &quot;Ajouter au panier&quot;</p>
        </div>
      ),
    },
  ];
}

const trigger = "flex items-center gap-1 rounded-lg px-3 py-2.5 font-display text-[15px] font-medium text-strong hover:bg-surface aria-[current=true]:bg-gold-tint aria-[current=true]:font-semibold aria-[current=true]:text-gold-deep";

/** "Integrations" in the navbar: a dropdown on large screens. */
export function IntegrationsMenu() {
  const t = useT();
  const items = useItems();
  const { path } = splitPath(usePathname());
  const active = items.some((i) => i.href === path);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button type="button" aria-haspopup="true" aria-expanded={open} aria-controls={listId} aria-current={active ? true : undefined} onClick={() => setOpen(!open)} className={trigger}>
        {t("Integrations")}
        <ChevronDown size={15} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={listId} className="menu-pop absolute start-1/2 z-40 mt-2 grid w-[min(720px,90vw)] -translate-x-1/2 grid-cols-[250px_1fr] overflow-hidden rounded-2xl border border-line bg-card shadow-[0_18px_40px_-16px_rgba(14,17,22,0.3)]">
          <ul className="flex flex-col gap-1 p-3">
            <li className="px-3 pt-2 pb-1 text-sm text-muted">{t("Integrations")}</li>
            {items.map((item, i) => (
              <li key={item.href}>
                <MLink
                  href={item.href}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setShown(i)}
                  onFocus={() => setShown(i)}
                  data-active={shown === i}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-surface data-[active=true]:bg-surface"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center">{item.icon}</span>
                  <span>
                    <b className="block font-display text-[16px]">{item.title}</b>
                    <span className="text-[13px] text-muted">{item.text}</span>
                  </span>
                </MLink>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-4 border-s border-line bg-paper p-6">
            <h3 className="text-xl">{items[shown].title}</h3>
            <p className="text-[14.5px] leading-relaxed text-body">{items[shown].blurb}</p>
            {items[shown].preview}
            <MLink href={items[shown].href} onClick={() => setOpen(false)} className="mt-auto text-sm font-semibold text-gold-deep hover:underline">
              {items[shown].cta}
            </MLink>
          </div>
        </div>
      )}
    </div>
  );
}

/** The same items as plain links, for the phone menu. */
export function IntegrationsLinks({ onNavigate }: { onNavigate: () => void }) {
  const t = useT();
  const items = useItems();
  const { path } = splitPath(usePathname());
  return (
    <div className="flex flex-col gap-1">
      <p className="px-3 pt-2 text-xs font-bold tracking-wider text-muted uppercase">{t("Integrations")}</p>
      {items.map((item, i) => (
        <MLink
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={path === item.href ? "page" : undefined}
          style={{ "--i": i + 1 } as React.CSSProperties}
          className="group drawer-item flex items-center gap-3.5 rounded-lg px-3 py-2.5 ps-6 font-display text-[17px] font-medium sm:py-3 text-strong hover:bg-surface aria-[current=page]:bg-gold-tint aria-[current=page]:font-semibold aria-[current=page]:text-gold-deep"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[50%_50%_50%_0] bg-surface transition-transform group-hover:scale-110 sm:hidden">{item.icon}</span>
          <span>
            {item.title}
            <span className="block text-[13px] font-normal text-muted">{item.text}</span>
          </span>
        </MLink>
      ))}
    </div>
  );
}
