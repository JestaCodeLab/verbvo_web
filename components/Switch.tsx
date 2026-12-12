/** An on/off switch with a gold knob. Announced to screen readers as a switch. */
export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (next: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`flex h-[22px] w-10 flex-none items-center rounded-full p-[3px] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-55 ${checked ? "justify-end bg-ink" : "justify-start bg-line-strong"}`}
    >
      <span className={`block size-4 rounded-full transition-colors duration-200 ${checked ? "bg-gold" : "bg-white"}`} />
    </button>
  );
}
