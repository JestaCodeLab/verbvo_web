import Link from "next/link";

const base =
  "group/tip relative inline-flex size-9 items-center justify-center rounded-lg border border-transparent text-muted transition hover:bg-surface hover:text-ink focus-visible:bg-surface focus-visible:text-ink active:scale-95 disabled:opacity-50";
const danger = "hover:text-danger focus-visible:text-danger";

/** The little label that appears on hover or keyboard focus. Not announced twice: the button already has an aria-label. */
function Tip({ label }: { label: string }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute end-0 bottom-full z-30 mb-1.5 translate-y-0.5 rounded-md bg-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-md transition duration-150 group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus-visible/tip:translate-y-0 group-focus-visible/tip:opacity-100">
      {label}
    </span>
  );
}

type Props = { label: string; icon: React.ReactNode; tone?: "default" | "danger" };

/** An icon-only button for a table row, with a hover tooltip. */
export function IconButton({ label, icon, tone = "default", ...rest }: Props & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} {...rest} className={`${base} ${tone === "danger" ? danger : ""}`}>
      {icon}
      <Tip label={label} />
    </button>
  );
}

/** The same, as a link. */
export function IconLink({ label, icon, href, tone = "default" }: Props & { href: string }) {
  return (
    <Link href={href} aria-label={label} className={`${base} ${tone === "danger" ? danger : ""}`}>
      {icon}
      <Tip label={label} />
    </Link>
  );
}
