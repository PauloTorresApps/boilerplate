const API_BASE = import.meta.env.VITE_API_BASE || "/api";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
};

const MUTATING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);
let csrfTokenCache: string | null = null;

function readCookie(name: string): string | null {
  const cookies = document.cookie.split(";").map((item) => item.trim());
  const found = cookies.find((item) => item.startsWith(`${name}=`));
  if (!found) {
    return null;
  }
  return decodeURIComponent(found.split("=")[1] || "");
}

async function ensureCsrfToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh) {
    const fromCookie = readCookie("csrf_token");
    if (fromCookie) {
      csrfTokenCache = fromCookie;
      return fromCookie;
    }
    if (csrfTokenCache) {
      return csrfTokenCache;
    }
  }

  const response = await fetch(`${API_BASE}/v1/auth/csrf`, {
    method: "GET",
    credentials: "include"
  });
  const payload = (await response.json()) as { csrfToken: string };
  csrfTokenCache = payload.csrfToken;
  return payload.csrfToken;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method || "GET";
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };

  if (MUTATING_METHODS.has(method)) {
    headers["X-CSRF-Token"] = await ensureCsrfToken();
  }

  let response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: "include",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (response.status === 403 && MUTATING_METHODS.has(method)) {
    headers["X-CSRF-Token"] = await ensureCsrfToken(true);
    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: "include",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(payload?.message || `Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}
