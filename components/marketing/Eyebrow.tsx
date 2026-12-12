import { Bubble } from "@/components/Bubble";

/** The small uppercase label above a section heading, with the brand's bubble ring in front. */
export function Eyebrow({ children, dark = false, className = "" }: { children: React.ReactNode; dark?: boolean; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] ${dark ? "text-gold" : "text-gold-deep"} ${className}`}>
      <Bubble size={15} strokeWidth={130} />
      {children}
    </p>
  );
}
