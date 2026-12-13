import type { Lang } from "@/lib/i18n";

/** Small flags drawn as SVG, because emoji flags don't show on Windows. English uses the UK flag. */
export function Flag({ lang, size = 20 }: { lang: Lang; size?: number }) {
  const common = { width: size, height: (size * 2) / 3, viewBox: "0 0 30 20", "aria-hidden": true, className: "shrink-0 rounded-[3px] ring-1 ring-black/10" } as const;
  if (lang === "ar")
    // The Arabic-speaking world has no single flag: green with a white crescent, a colour and mark many of its flags share.
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#0B6B3A" />
        <circle cx="14" cy="10" r="5.2" fill="#fff" />
        <circle cx="16" cy="10" r="4.4" fill="#0B6B3A" />
        <path d="M19.6 10l1.6 0.5-1 1.3v-3.6l1 1.3z" fill="#fff" />
      </svg>
    );
  if (lang === "pt")
    // Brazil, the largest Portuguese-speaking market.
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#009C3B" />
        <path d="M15 2.5L27 10L15 17.5L3 10z" fill="#FFDF00" />
        <circle cx="15" cy="10" r="4.2" fill="#002776" />
      </svg>
    );
  if (lang === "de")
    return (
      <svg {...common}>
        <rect width="30" height="6.7" fill="#000" />
        <rect y="6.7" width="30" height="6.7" fill="#DD0000" />
        <rect y="13.3" width="30" height="6.7" fill="#FFCE00" />
      </svg>
    );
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
