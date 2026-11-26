import { ApiError } from "../types";

function readCsrfCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("hervoice_csrf="));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

export interface HttpClient {
  apiRequest<T>(
    path: string,
    options?: RequestInit,
    skipUnauthorizedCallback?: boolean,
  ): Promise<T>;
  setOnUnauthorizedHandler(handler: (() => void) | null): void;
  clearCsrfToken(): void;
}

export function createHttpClient(apiBaseUrl: string): HttpClient {
  const base = apiBaseUrl.replace(/\/$/, "");
  let inMemoryCsrfToken: string | null = null;
  let onUnauthorizedHandler: (() => void) | null = null;

  return {
    setOnUnauthorizedHandler(handler: (() => void) | null) {
      onUnauthorizedHandler = handler;
    },

    clearCsrfToken() {
      inMemoryCsrfToken = null;
    },

    async apiRequest<T>(
      path: string,
      options: RequestInit = {},
      skipUnauthorizedCallback = false,
    ): Promise<T> {
      const method = (options.method ?? "GET").toUpperCase();
      const headers = new Headers(options.headers);
      if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }

      if (["POST", "PATCH", "PUT", "DELETE"].includes(method)) {
        const csrf = readCsrfCookie() ?? inMemoryCsrfToken;
        if (csrf) {
          headers.set("X-CSRF-Token", csrf);
        }
      }

      const res = await fetch(`${base}${path}`, {
        ...options,
        headers,
        credentials: "include",
      });

      const text = await res.text();
      let parsed: unknown = null;
      try {
        parsed = text ? JSON.parse(text) : null;
      } catch {
        parsed = null;
      }

      if (!res.ok) {
        if (
          res.status === 401 &&
          !skipUnauthorizedCallback &&
          onUnauthorizedHandler
        ) {
          onUnauthorizedHandler();
        }
        const rawMsg =
          parsed &&
          typeof parsed === "object" &&
          "message" in parsed &&
          (parsed as { message: unknown }).message;
        const msg = Array.isArray(rawMsg)
          ? rawMsg.join(". ")
          : typeof rawMsg === "string"
            ? rawMsg
            : `Request failed (${res.status})`;
        const rawReason =
          parsed &&
          typeof parsed === "object" &&
          "reason" in parsed &&
          typeof (parsed as { reason?: unknown }).reason === "string"
            ? (parsed as { reason: string }).reason
            : undefined;
        throw new ApiError(res.status, msg, rawReason);
      }

      if (
        parsed &&
        typeof parsed === "object" &&
        "csrfToken" in parsed &&
        typeof (parsed as { csrfToken?: unknown }).csrfToken === "string"
      ) {
        inMemoryCsrfToken = (parsed as { csrfToken: string }).csrfToken;
      }

      return parsed as T;
    },
  };
}
