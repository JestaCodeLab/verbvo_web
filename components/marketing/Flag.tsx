import type { Lang } from "@/lib/i18n";

/** Small flags drawn as SVG, because emoji flags don't show on Windows. English uses the UK flag. */
export function Flag({ lang, size = 20 }: { lang: Lang; size?: number }) {
  const common = { width: size, height: (size * 2) / 3, viewBox: "0 0 30 20", "aria-hidden": true, className: "shrink-0 rounded-[3px] ring-1 ring-black/10" } as const;
  if (lang === "fr")
    return (
      <svg {...common}>
        <rect width="10" height="20" fill="#0055A4" />
        <rect x="10" width="10" height="20" fill="#fff" />
        <rect x="20" width="10" height="20" fill="#EF4135" />
      </svg>
    );
  if (lang === "es")
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#AA151B" />
        <rect y="5" width="30" height="10" fill="#F1BF00" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0L30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M15 0V20M0 10H30" stroke="#fff" strokeWidth="6" />
      <path d="M15 0V20M0 10H30" stroke="#C8102E" strokeWidth="3.4" />
    </svg>
  );
}
