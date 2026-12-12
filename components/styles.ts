const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-sm font-semibold transition duration-150 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100";

/** Gold buttons always take black text (brand rule). */
export const primaryButton = `${button} bg-gold text-ink hover:bg-[#f0b800]`;
export const darkButton = `${button} bg-ink text-white hover:bg-charcoal`;
export const secondaryButton = `${button} border border-line-strong bg-white text-ink hover:bg-surface`;

export const field =
  "mt-1.5 h-12 w-full rounded-[10px] border border-line-strong bg-white px-3.5 text-[15px] font-normal text-ink placeholder:text-muted/60";
export const card = "rounded-2xl border border-line bg-white";
export const textLink = "font-semibold text-gold-deep hover:underline";
export const eyebrow = "text-sm font-bold uppercase tracking-[0.08em] text-gold-deep";
