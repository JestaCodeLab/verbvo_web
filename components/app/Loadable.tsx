import type { SWRResponse } from "swr";
import { Loading } from "@/components/Loading";

/** Shows a spinner until the data is here, or a message if it couldn't be loaded. */
export function Loadable<T>({ swr, children }: { swr: SWRResponse<T>; children: (data: T) => React.ReactNode }) {
  if (swr.data !== undefined) return <>{children(swr.data)}</>;
  if (swr.error && swr.error.status !== 401) {
    return (
      <div role="alert" className="rounded-xl border border-line bg-white p-8 text-center text-sm">
        <p className="mb-3 text-body">{swr.error.message || "Couldn’t load this page."}</p>
        <button type="button" onClick={() => swr.mutate()} className="font-semibold text-gold-deep">
          Try again
        </button>
      </div>
    );
  }
  return <Loading />;
}
