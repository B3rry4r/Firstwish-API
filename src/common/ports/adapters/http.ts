/** Small JSON-over-HTTPS helper for provider adapters. Errors carry the provider name and status, never the request body. */
export class ProviderError extends Error {
  constructor(
    readonly provider: string,
    readonly status: number,
    message: string,
  ) {
    super(`${provider} answered ${status}: ${message}`);
    this.name = "ProviderError";
  }
}

/** `timeoutMs` is the limit of this one fetch (default 20 s); a long answer (a Studio draft) asks for more. */
export async function postJson<T>(provider: string, url: string, headers: Record<string, string>, body: unknown, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
  return requestJson<T>(provider, url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) }, timeoutMs);
}

export async function getJson<T>(provider: string, url: string, headers: Record<string, string>): Promise<T> {
  return requestJson<T>(provider, url, { method: "GET", headers });
}

const DEFAULT_TIMEOUT_MS = 20_000;

/** The provider's own error from a JSON body ({"error":{"type","message"}}), as "type: message"; else the start of the body. */
function errorDetail(text: string): string {
  try {
    const e = (JSON.parse(text) as { error?: { type?: unknown; message?: unknown } }).error;
    const type = typeof e?.type === "string" ? e.type : "";
    const message = typeof e?.message === "string" ? e.message : "";
    if (type || message) return `${type}${type && message ? ": " : ""}${message}`.slice(0, 300);
  } catch {
    /* not JSON: the start of the body */
  }
  return text.slice(0, 300);
}

async function requestJson<T>(provider: string, url: string, init: RequestInit, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  const text = await res.text();
  if (!res.ok) throw new ProviderError(provider, res.status, errorDetail(text));
  return (text ? JSON.parse(text) : {}) as T;
}
