import { COUNTRY, nativeName, type LanguageCode } from "@/lib/languages";

export type SwitcherStyle = "long" | "short";
export type FlagSide = "left" | "right";
export type SwitcherLanguage = { code: LanguageCode; name: string; short: string; country: string };

/** The languages to put in the menu: the original first, then the ones being translated into. */
export const switcherLanguages = (source: LanguageCode, targets: LanguageCode[]): SwitcherLanguage[] =>
  [source, ...targets].map((code) => ({ code, name: nativeName(code), short: code.toUpperCase(), country: COUNTRY[code] }));

const js = (languages: SwitcherLanguage[], indent: string) =>
  languages.map((l) => `${indent}{ code: "${l.code}", name: "${l.name}", short: "${l.short}", country: "${l.country}" }`).join(",\n");

/**
 * A script for any website. No libraries: it draws a dropdown with a flag and a name per language, inherits the site's
 * font and text colour, and links to the same page under the language's address (the original language has none).
 */
export function htmlSnippet(languages: SwitcherLanguage[], style: SwitcherStyle, flag: FlagSide, original: LanguageCode): string {
  const label = style === "long" ? "name" : "short";
  return `<!-- Put this where the language menu should appear -->
<div id="verbvo-lang"></div>

<style>
  .vbv { position: relative; display: inline-block; font: inherit; color: inherit; }
  .vbv button, .vbv a { display: flex; align-items: center; gap: 8px; font: inherit; color: inherit; text-decoration: none; ${flag === "right" ? "flex-direction: row-reverse; justify-content: space-between;" : ""} }
  .vbv button { padding: 8px 12px; background: transparent; border: 1px solid currentColor; border-radius: 8px; cursor: pointer; opacity: .9; }
  .vbv ul { position: absolute; inset-inline-start: 0; top: calc(100% + 4px); z-index: 50; margin: 0; padding: 4px; list-style: none; min-width: 100%; max-height: 280px; overflow-y: auto; background: Canvas; color: CanvasText; border: 1px solid rgba(128,128,128,.35); border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,.15); }
  .vbv a { padding: 8px 12px; border-radius: 6px; white-space: nowrap; }
  .vbv a:hover { background: rgba(128,128,128,.15); }
  .vbv img { width: 20px; height: 14px; border-radius: 2px; object-fit: cover; }
</style>

<script>
(function () {
  var original = "${original}";
  var languages = [
${js(languages, "    ")}
  ];
  var first = location.pathname.split("/")[1];
  var current = languages.filter(function (l) { return l.code === first; })[0] || languages.filter(function (l) { return l.code === original; })[0];
  var rest = location.pathname.replace(new RegExp("^/" + first + "(?=/|$)"), "") || "/";
  function flag(l) { return '<img alt="" src="https://flagcdn.com/w40/' + l.country.toLowerCase() + '.png">'; }
  function href(l) { return (l.code === original ? "" : "/" + l.code) + rest + location.search; }

  var root = document.getElementById("verbvo-lang");
  root.className = "vbv";
  root.innerHTML =
    '<button type="button" aria-haspopup="true" aria-expanded="false">' + flag(current) + "<span>" + current.${label} + "</span></button>" +
    '<ul hidden>' + languages.map(function (l) {
      return '<li><a href="' + href(l) + '" hreflang="' + l.code + '" lang="' + l.code + '">' + flag(l) + "<span>" + l.${label} + "</span></a></li>";
    }).join("") + "</ul>";

  var button = root.querySelector("button"), list = root.querySelector("ul");
  function toggle(open) { list.hidden = !open; button.setAttribute("aria-expanded", open); }
  button.addEventListener("click", function () { toggle(list.hidden); });
  document.addEventListener("click", function (e) { if (!root.contains(e.target)) toggle(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
})();
</script>`;
}

/** A React component (Next.js or any React app). Drop it in a header; it inherits the site's font. */
export function reactSnippet(languages: SwitcherLanguage[], style: SwitcherStyle, flag: FlagSide, original: LanguageCode): string {
  const label = style === "long" ? "name" : "short";
  const flags = [...new Set(languages.map((l) => l.country))];
  return `"use client";

import { ${flags.join(", ")} } from "country-flag-icons/react/3x2";
import { useEffect, useRef, useState } from "react";

const ORIGINAL = "${original}";
const FLAGS = { ${flags.join(", ")} };
const LANGUAGES = [
${js(languages, "  ")},
];

/** Language menu. Inherits your site's font and colour. Adjust href() to match how your site writes language addresses. */
export function LanguageSwitcher({ lang, path }: { lang: string; path: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
  const href = (code: string) => (code === ORIGINAL ? "" : "/" + code) + path;

  useEffect(() => {
    const away = (e: Event) => root.current?.contains(e.target as Node) || setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const row = { display: "flex", alignItems: "center", gap: 8, flexDirection: "${flag === "right" ? "row-reverse" : "row"}"${flag === "right" ? ', justifyContent: "space-between"' : ""} } as const;
  const Flag = ({ country }: { country: string }) => {
    const Svg = FLAGS[country as keyof typeof FLAGS];
    return <Svg width={20} style={{ borderRadius: 2 }} aria-hidden />;
  };

  return (
    <div ref={root} style={{ position: "relative", display: "inline-block", font: "inherit", color: "inherit" }}>
      <button type="button" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)} style={{ ...row, font: "inherit", color: "inherit", background: "transparent", border: "1px solid currentColor", borderRadius: 8, padding: "8px 12px", cursor: "pointer" }}>
        <Flag country={current.country} />
        <span>{current.${label}}</span>
      </button>
      {open && (
        <ul style={{ position: "absolute", insetInlineStart: 0, top: "calc(100% + 4px)", zIndex: 50, margin: 0, padding: 4, listStyle: "none", minWidth: "100%", maxHeight: 280, overflowY: "auto", background: "Canvas", color: "CanvasText", border: "1px solid rgba(128,128,128,.35)", borderRadius: 10, boxShadow: "0 10px 30px rgba(0,0,0,.15)" }}>
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <a href={href(l.code)} hrefLang={l.code} lang={l.code} style={{ ...row, padding: "8px 12px", color: "inherit", textDecoration: "none", whiteSpace: "nowrap" }}>
                <Flag country={l.country} />
                <span>{l.${label}}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}`;
}
