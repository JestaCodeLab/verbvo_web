"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import useSWR, { type SWRConfiguration } from "swr";
import { ApiError, fetcher } from "./api-client";
import type { Me } from "./types";

/** Loads from the API. A 401 (not signed in, even after renewing) sends the person to the sign-in page. */
export function useApi<T>(path: string | null, options: SWRConfiguration<T> = {}) {
  const router = useRouter();
  const result = useSWR<T, ApiError>(path, fetcher<T>, { shouldRetryOnError: false, revalidateOnFocus: false, ...options });
  const status = result.error?.status;
  useEffect(() => {
    if (status === 401) router.replace("/login");
  }, [status, router]);
  return result;
}

/** The signed-in user, their plan and their projects. */
export const useMe = () => useApi<Me>("me", { revalidateOnFocus: true });
