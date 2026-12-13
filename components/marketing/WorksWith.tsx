import { Link2 } from "lucide-react";
import { type Lang } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { BRAND_LOGOS } from "@/lib/brand-logos";

const nameClass = "font-display text-[19px] font-bold tracking-tight text-ink";

function Items() {
  return (
    <>
      {BRAND_LOGOS.map((b) => (
        <li key={b.name} className="flex flex-none items-center gap-2.5">
          <svg viewBox={b.viewBox ?? "0 0 24 24"} aria-hidden="true" fill={b.color} className={`flex-none ${b.viewBox ? "h-[22px] w-auto" : "size-7"}`}>
            <path d={b.path} />
          </svg>
          <span className={nameClass}>{b.name}</span>
        </li>
      ))}
      <li className="flex flex-none items-center gap-2.5">
        <Link2 size={28} strokeWidth={1.9} aria-hidden="true" />
        <span className={nameClass}>REST API</span>
      </li>
    </>
  );
}

/** "Works with" strip: the logos slide past in a loop, and stop when hovered or for people who prefer less motion. */
export function WorksWith({ lang }: { lang: Lang }) {
  const label = getT(lang)("Works with");
  return (
    <section aria-label={label} className="overflow-hidden border-y border-line bg-card py-7">
      <div className="mx-auto flex max-w-[1360px] items-center gap-10 px-5 sm:px-8">
        <p className="flex-none text-sm font-medium tracking-[0.08em] text-muted uppercase max-sm:hidden">{label}</p>
        <div className="marquee relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
          <div className="marquee-track flex w-max">
            <ul className="flex flex-none items-center gap-14 pe-14">
              <Items />
            </ul>
            {/* The same list again, so the loop has no gap. Hidden from screen readers. */}
            <ul aria-hidden="true" className="flex flex-none items-center gap-14 pe-14">
              <Items />
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
