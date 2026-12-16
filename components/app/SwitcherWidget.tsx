"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { CodeTabs } from "@/components/CodeTabs";
import { LangFlag } from "@/components/LangFlag";
import { useT } from "@/components/marketing/LangProvider";
import { card } from "@/components/styles";
import type { LanguageCode } from "@/lib/languages";
import { htmlSnippet, reactSnippet, switcherLanguages, type FlagSide, type SwitcherLanguage, type SwitcherStyle } from "@/lib/switcher";

const FONTS = [
  { key: "sans", label: "Sans-serif", css: "ui-sans-serif, system-ui, sans-serif" },
  { key: "serif", label: "Serif", css: "Georgia, 'Times New Roman', serif" },
  { key: "mono", label: "Monospace", css: "ui-monospace, Menlo, monospace" },
] as const;

/** What visitors will see. Same structure and spacing as the code, and it takes the font of whatever it sits in. */
function Preview({ languages, style, flag }: { languages: SwitcherLanguage[]; style: SwitcherStyle; flag: FlagSide }) {
  const [open, setOpen] = useState(true);
  const [current, setCurrent] = useState(languages[1]?.code ?? languages[0].code);
  const id = useId();
  const active = languages.find((l) => l.code === current) ?? languages[0];
  const label = (l: SwitcherLanguage) => (style === "long" ? l.name : l.short);
  const row = `flex items-center gap-2 ${flag === "right" ? "flex-row-reverse justify-between" : ""}`;

  return (
    <div className="relative inline-block" style={{ font: "inherit", color: "inherit" }}>
      <button type="button" aria-haspopup="true" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`${row} rounded-lg border border-current px-3 py-2 opacity-90`} style={{ font: "inherit", color: "inherit" }}>
        <LangFlag code={active.code} size={20} className="!ring-0" />
        <span>{label(active)}</span>
        <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul id={id} className="absolute start-0 top-[calc(100%+4px)] z-10 m-0 max-h-[280px] min-w-full list-none overflow-y-auto rounded-[10px] border border-black/15 bg-white p-1 text-black shadow-[0_10px_30px_rgba(0,0,0,0.15)]" style={{ font: "inherit" }}>
          {languages.map((l) => (
            <li key={l.code}>
              <button type="button" onClick={() => { setCurrent(l.code); setOpen(false); }} className={`${row} w-full rounded-md px-3 py-2 text-start whitespace-nowrap hover:bg-black/5`} style={{ font: "inherit", color: "inherit" }}>
                <LangFlag code={l.code} size={20} className="!ring-0" />
                <span className="flex-1">{label(l)}</span>
                {l.code === active.code && <Check size={14} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SwitcherWidget({ source, targets }: { source: LanguageCode; targets: LanguageCode[] }) {
  const t = useT();
  const [flag, setFlag] = useState<FlagSide>("left");
  const [show, setShow] = useState<"both" | SwitcherStyle>("both");
  const [font, setFont] = useState<(typeof FONTS)[number]["key"]>("sans");
  const languages = switcherLanguages(source, targets);
  const fontCss = FONTS.find((f) => f.key === font)!.css;
  const variations: { style: SwitcherStyle; title: string; text: string }[] = [
    { style: "long", title: t("Full names"), text: t("The language’s own name in full, such as Français. Best when the header has room.") },
    { style: "short", title: t("Short codes"), text: t("A two-letter code, such as FR. Best for crowded headers and phones.") },
  ];
  const segmented = "flex gap-1 rounded-lg bg-surface p-[3px]";
  const segment = "rounded-md px-3.5 py-[7px] text-[13px] font-semibold text-muted transition-colors aria-checked:bg-card aria-checked:text-ink aria-checked:shadow-[0_1px_2px_rgba(0,0,0,0.1)]";

  return (
    <div>
      <section className={`${card} mb-5 flex flex-wrap items-center gap-x-8 gap-y-4 p-5`}>
        <div>
          <p className="mb-1.5 text-[13px] font-semibold">{t("Flag position")}</p>
          <div role="radiogroup" aria-label={t("Flag position")} className={segmented}>
            {(
              [
                ["left", t("Left")],
                ["right", t("Right")],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="radio" aria-checked={flag === k} onClick={() => setFlag(k)} className={segment}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-[13px] font-semibold">{t("Style")}</p>
          <div role="radiogroup" aria-label={t("Style")} className={segmented}>
            {(
              [
                ["both", t("Both")],
                ["long", t("Full names")],
                ["short", t("Short codes")],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="radio" aria-checked={show === k} onClick={() => setShow(k)} className={segment}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-[13px] font-semibold">{t("Preview on a site that uses")}</p>
          <div role="radiogroup" aria-label={t("Preview font")} className={segmented}>
            {FONTS.map((f) => (
              <button key={f.key} type="button" role="radio" aria-checked={font === f.key} onClick={() => setFont(f.key)} className={segment}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <p className="min-w-[240px] flex-1 text-[13px] leading-normal text-muted">{t("The menu takes your site’s own font and text colour, so it looks like part of your site. It lists the original language and every language you translate into, and grows with them.")}</p>
      </section>

      <div className="flex flex-col gap-5">
        {variations.filter((v) => show === "both" || show === v.style).map((v) => (
          <section key={v.style} className={`${card} overflow-hidden`}>
            <div className="border-b border-hair px-5 py-4">
              <h2 className="text-lg">{v.title}</h2>
              <p className="mt-[3px] text-[13px] text-muted">{v.text}</p>
            </div>
            <div className="grid gap-5 p-5 lg:grid-cols-2">
              <div className="min-w-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t("What your visitors see")}</p>
                <div className="overflow-hidden rounded-xl border border-line bg-white text-[15px] text-black" style={{ fontFamily: fontCss }}>
                  <div className="flex items-center gap-2 border-b border-black/10 bg-[#f4f4f1] px-3 py-2" aria-hidden="true">
                    <span className="size-2.5 rounded-full bg-black/15" />
                    <span className="size-2.5 rounded-full bg-black/15" />
                    <span className="size-2.5 rounded-full bg-black/15" />
                  </div>
                  <div className="flex items-center justify-between gap-4 px-5 py-4">
                    <b className="text-base">{t("Your website")}</b>
                    <Preview key={`${v.style}-${flag}-${languages.length}`} languages={languages} style={v.style} flag={flag} />
                  </div>
                  <div aria-hidden="true" className="min-h-[190px] px-5 pb-5 text-sm leading-relaxed text-black/50">
                    {t("Welcome to our shop. Fast delivery, fair prices.")}
                  </div>
                </div>
              </div>
              <div className="min-w-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{t("Add it to your site")}</p>
                <CodeTabs
                  maxHeight={440}
                  tabs={[
                    { label: "HTML", code: htmlSnippet(languages, v.style, flag, source) },
                    { label: "React", code: reactSnippet(languages, v.style, flag, source) },
                  ]}
                />
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
