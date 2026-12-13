"use client";

import Link from "next/link";
import { useT } from "@/components/marketing/LangProvider";
import { SITE_NAME } from "@/lib/site";

/** The outlined wordmark from the brand kit. The letters take the text colour; the bubble "o" is always gold. */
export function Wordmark({ height = 24, className }: { height?: number; className?: string }) {
  return (
    <svg viewBox="-24 -740 3237 792" height={height} width={(height * 3237) / 792} role="img" aria-label={SITE_NAME} className={className}>
      <g fill="currentColor">
        <path transform="translate(0 0) scale(1 -1)" d="M174 0 16 496H150L265 92H283L398 496H532L374 0Z" />
        <path transform="translate(528 0) scale(1 -1)" d="M296 -14Q222 -14 165.5 17.5Q109 49 77.5 106.5Q46 164 46 242V254Q46 332 77.0 389.5Q108 447 164.0 478.5Q220 510 294 510Q367 510 421.0 477.5Q475 445 505.0 387.5Q535 330 535 254V211H174Q176 160 212.0 128.0Q248 96 300 96Q353 96 378.0 119.0Q403 142 416 170L519 116Q505 90 478.5 59.5Q452 29 408.0 7.5Q364 -14 296 -14ZM175 305H407Q403 348 372.5 374.0Q342 400 293 400Q242 400 212.0 374.0Q182 348 175 305Z" />
        <path transform="translate(1085 0) scale(1 -1)" d="M70 0V496H194V440H212Q223 470 248.5 484.0Q274 498 308 498H368V386H306Q258 386 227.0 360.5Q196 335 196 282V0Z" />
        <path transform="translate(1461 0) scale(1 -1)" d="M368 -14Q301 -14 265.0 9.0Q229 32 212 60H194V0H70V700H196V439H214Q225 457 243.5 473.0Q262 489 292.5 499.5Q323 510 368 510Q428 510 479.0 480.5Q530 451 561.0 394.0Q592 337 592 256V240Q592 159 561.0 102.0Q530 45 479.0 15.5Q428 -14 368 -14ZM330 96Q388 96 427.0 133.5Q466 171 466 243V253Q466 325 427.5 362.5Q389 400 330 400Q272 400 233.0 362.5Q194 325 194 253V243Q194 171 233.0 133.5Q272 96 330 96Z" />
        <path transform="translate(2079 0) scale(1 -1)" d="M174 0 16 496H150L265 92H283L398 496H532L374 0Z" />
      </g>
      <path d="M2712.0 -248 A201.0 201.0 0 1 1 2913 -47.0 L2712.0 -47.0 Z" fill="none" stroke="#FFC400" strokeWidth="118" strokeLinejoin="miter"/>
    </svg>
  );
}

export function Logo({ href = "/", height = 24, className = "text-ink" }: { href?: string; height?: number; className?: string }) {
  const t = useT();
  return (
    <Link href={href} aria-label={t("{name} home", { name: SITE_NAME })} className={`inline-flex items-center ${className}`}>
      <Wordmark height={height} />
    </Link>
  );
}
