import { Bubble } from "@/components/Bubble";

/**
 * The page loader: the brand's bubble "o" turning on its own, nothing else. Used wherever a screen is waiting for data.
 */
export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[50vh] flex-1 items-center justify-center p-10">
      <Bubble size={44} strokeWidth={96} className="animate-[vb-turn_1.15s_cubic-bezier(0.55,0.15,0.35,0.85)_infinite] motion-reduce:animate-none" />
      <span className="sr-only">{label}…</span>
    </div>
  );
}
