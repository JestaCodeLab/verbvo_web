import { Check } from "lucide-react";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & {
  children: React.ReactNode;
  /** Extra classes for the whole label. */
  className?: string;
};

/** A checkbox that looks like the rest of the app. The real input stays in place, so forms, labels and keyboards work. */
export function Checkbox({ children, className = "", ...input }: Props) {
  return (
    <label className={`group inline-flex cursor-pointer items-center gap-2.5 text-sm has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55 ${className}`}>
      <input type="checkbox" {...input} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-line-strong bg-white text-gold transition duration-150 group-hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-deep peer-active:scale-90 peer-checked:[&>svg]:scale-100 peer-checked:[&>svg]:opacity-100"
      >
        <Check size={13} strokeWidth={3.5} className="scale-50 opacity-0 transition duration-150" />
      </span>
      <span>{children}</span>
    </label>
  );
}
