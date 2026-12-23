const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:8080";

let cachedCsrfToken: string | null = null;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function getCsrfToken(forceRefresh = false): Promise<string> {
  if (cachedCsrfToken && !forceRefresh) {
    return cachedCsrfToken;
  }
  const res = await fetch(`${API_BASE}/api/auth/csrf`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new ApiError("Gagal menyiapkan token keamanan. Coba muat ulang halaman.", res.status);
  }
  const data = (await res.json()) as { csrf_token: string };
  cachedCsrfToken = data.csrf_token;
  return cachedCsrfToken;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);

  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (isMutation) {
    const csrfToken = await getCsrfToken();
    headers.set("X-CSRF-Token", csrfToken);
  }

  const doFetch = () =>
    fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: "include",
      cache: "no-store",
    });

  let res = await doFetch();

  // Retry once if CSRF cookie rotated
  if (isMutation && res.status === 403) {
    const cloned = res.clone();
    try {
      const errBody = (await cloned.json()) as { error?: string };
      if (errBody.error?.toLowerCase().includes("csrf")) {
        const freshToken = await getCsrfToken(true);
        headers.set("X-CSRF-Token", freshToken);
        res = await doFetch();
      }
    } catch {
      // Fall through to normal error handling
    }
  }

  if (!res.ok) {
    let message = "Terjadi kesalahan saat memproses permintaan.";
    try {
      const payload = (await res.json()) as { error?: string };
      if (payload.error) {
        message = payload.error;
      }
    } catch {
      // Keep default Indonesian error message
    }
    throw new ApiError(message, res.status);
  }

  return (await res.json()) as T;
}

export const VIRTUAL_NFC_STORAGE_KEY = "eperpus_virtual_nfc_uid";

export function saveVirtualNfcUid(uid?: string): void {
  if (typeof window === "undefined" || !uid) return;
  try {
    window.localStorage.setItem(VIRTUAL_NFC_STORAGE_KEY, uid);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function getSavedVirtualNfcUid(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(VIRTUAL_NFC_STORAGE_KEY);
  } catch {
    return null;
  }
}
