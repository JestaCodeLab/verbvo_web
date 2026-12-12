import { LoaderCircle } from "lucide-react";

export function Loading() {
  return (
    <p role="status" className="flex flex-1 items-center justify-center gap-2 p-10 text-sm text-muted">
      <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
      Loading…
    </p>
  );
}
