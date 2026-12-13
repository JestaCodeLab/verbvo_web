import { CN, DE, ES, FR, GB, GH, IN, IT, JP, KE, KR, NG, NL, PL, PT, SA, TR } from "country-flag-icons/react/3x2";
import type { FlagComponent } from "country-flag-icons/react/3x2";
import type { LanguageCode } from "@/lib/languages";

// One flag for each language. Where a language has many countries, the one with the most speakers online.
const FLAGS: Record<LanguageCode, FlagComponent> = {
  en: GB, fr: FR, es: ES, de: DE, it: IT, pt: PT, nl: NL, pl: PL, tr: TR, ar: SA, hi: IN, ja: JP, ko: KR, zh: CN, sw: KE, yo: NG, tw: GH,
};

/** A small flag for a language. Drawn as SVG, since emoji flags show as letters on Windows. */
export function LangFlag({ code, size = 20, className = "" }: { code: string; size?: number; className?: string }) {
  const Svg = FLAGS[code as LanguageCode];
  if (!Svg) return null;
  return <Svg aria-hidden="true" width={size} height={(size * 2) / 3} className={`shrink-0 rounded-[3px] ring-1 ring-black/10 ${className}`} />;
}

/** The flag followed by the name, for lists, tabs and table headers. */
export function WithFlag({ code, children, size = 18 }: { code: string; children: React.ReactNode; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LangFlag code={code} size={size} />
      {children}
    </span>
  );
}
