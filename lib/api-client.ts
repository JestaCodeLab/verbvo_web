/**
 * Talks to the verbvo API from the browser. Sign-in lives in HttpOnly cookies the API sets, which the browser sends
 * back by itself, so this code never sees a token. When an access token has expired (15 minutes), the first request to
 * fail asks the API for a new one and everyone waiting tries again.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

export type ApiResult<T> = { error: string; data?: T; status: number };

const send = (method: string, path: string, body?: unknown) =>
  fetch(`${API_URL}/v1/${path.replace(/^\//, "")}`, {
    method,
    credentials: "include",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

let renewing: Promise<boolean> | undefined;
function renew() {
  renewing ??= send("POST", "auth/refresh", {})
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      renewing = undefined;
    });
  return renewing;
}

/** Signing in and out and the like handle their own 401s; for everything else a 401 means "renew and try again". */
const ownsSession = (path: string) => /^\/?auth\/(login|signup|code|password\/(forgot|reset)|refresh|logout)/.test(path);

export async function request<T = Record<string, never>>(method: string, path: string, body?: unknown): Promise<ApiResult<T>> {
  try {
    let response = await send(method, path, body);
    if (response.status === 401 && !ownsSession(path) && (await renew())) response = await send(method, path, body);
    const json = (await response.json().catch(() => ({}))) as T & { error?: string };
    return response.ok ? { error: "", data: json, status: response.status } : { error: json.error || "Something went wrong. Please try again.", status: response.status };
  } catch {
    return { error: "Couldn’t reach the server. Please try again.", status: 0 };
  }
}

/** POST, for the many places that send a form to the API. */
export const api = <T = Record<string, never>>(path: string, body: object = {}) => request<T>("POST", path, body);
/** For the account routes: an error message, or "" if it worked. */
export const postAuth = async (path: string, body: object = {}) => (await api(`auth/${path}`, body)).error;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** For SWR. */
export async function fetcher<T>(path: string): Promise<T> {
  const { error, data, status } = await request<T>("GET", path);
  if (error || data === undefined) throw new ApiError(error, status);
  return data;
}
