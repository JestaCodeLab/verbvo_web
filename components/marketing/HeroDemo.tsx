"use client";

import { useState } from "react";
import { Bubble, bubbleChip } from "@/components/Bubble";

const SHOP = {
  en: {
    label: "EN",
    name: "English",
    badge: "New season",
    title: "Wool blankets, woven slowly.",
    body: "Made in small batches from undyed Icelandic wool. Free returns for 60 days.",
    cta: "Shop blankets",
    note: "Original",
  },
  fr: {
    label: "FR",
    name: "Français",
    badge: "Nouvelle saison",
    title: "Plaids en laine, tissés lentement.",
    body: "Fabriqués en petites séries en laine islandaise non teinte. Retours gratuits pendant 60 jours.",
    cta: "Voir les plaids",
    note: "Traduit par Verbvo",
  },
  es: {
    label: "ES",
    name: "Español",
    badge: "Nueva temporada",
    title: "Mantas de lana, tejidas sin prisa.",
    body: "Hechas en pequeños lotes con lana islandesa sin teñir. Devoluciones gratis durante 60 días.",
    cta: "Ver mantas",
    note: "Traducido por Verbvo",
  },
  de: {
    label: "DE",
    name: "Deutsch",
    badge: "Neue Saison",
    title: "Wolldecken, langsam gewebt.",
    body: "In kleinen Serien aus ungefärbter isländischer Wolle gefertigt. 60 Tage kostenlose Rückgabe.",
    cta: "Decken ansehen",
    note: "Übersetzt von Verbvo",
  },
};
type Code = keyof typeof SHOP;

export function HeroDemo() {
  const [lang, setLang] = useState<Code>("fr");
  const shop = SHOP[lang];

  const chip = `${bubbleChip} absolute z-20 hidden items-center gap-2 px-4 py-2.5 text-[15px] font-semibold whitespace-nowrap shadow-[0_12px_30px_-14px_rgba(0,0,0,0.35)] lg:inline-flex`;
  const code = "text-[11px] font-bold tracking-[0.06em] opacity-60";

  return (
    <div className="relative">
      <Bubble
        solid
        size={300}
        className="absolute -top-[60px] -right-[70px] z-0 max-sm:hidden"
      />
      <span
        aria-hidden="true"
        className={`${chip} top-[135px] -left-[45px] bg-ink text-white`}
      >
        <b className={code}>EN</b>Hello
      </span>
      <span
        aria-hidden="true"
        className={`${chip} top-[210px] -right-9 bg-gold text-ink`}
      >
        <b className={code}>FR</b>Bonjour
      </span>
      <span
        aria-hidden="true"
        className={`${chip} -bottom-5 left-[55%] border border-[#e2e2db] bg-white text-ink`}
      >
        <b className={code}>ES</b>Hola
      </span>
      <div className="relative z-10 overflow-hidden rounded-2xl border border-[#e2e2db] bg-white shadow-[0_24px_60px_-24px_rgba(14,17,22,0.25)]">
        <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2.5 rounded-full bg-line-strong" />
          ))}
          <div className="ml-3 flex-1 rounded-md border border-line bg-white px-2.5 py-1.5 font-mono text-xs text-muted">
            yourstore.com/{lang}/
          </div>
        </div>
        <div className="p-7">
          <div className="mb-7 flex items-center justify-between gap-3">
            <span className="font-display text-lg font-bold">Nordic Goods</span>
            <div className="flex gap-1 rounded-[10px] bg-surface p-1">
              {(Object.keys(SHOP) as Code[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-label={SHOP[code].name}
                  aria-pressed={code === lang}
                  onClick={() => setLang(code)}
                  className="min-h-8 rounded-[7px] px-3 text-[13px] font-semibold text-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
                >
                  {SHOP[code].label}
                </button>
              ))}
            </div>
          </div>
          <div lang={lang}>
            <div className="mb-5 flex h-36 items-end rounded-xl bg-[#efebe3] p-4">
              <span className="rounded-md bg-ink px-2.5 py-1.5 text-xs font-semibold text-white">
                {shop.badge}
              </span>
            </div>
            <h2 className="text-2xl leading-tight sm:min-h-8">{shop.title}</h2>
            <p className="mt-2 mb-4 min-h-12 text-[15px] leading-normal text-body">
              {shop.body}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white">
                {shop.cta}
              </span>
              <span className="rounded-md bg-success-tint px-2 py-1 text-xs font-semibold text-success">
                {shop.note}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
