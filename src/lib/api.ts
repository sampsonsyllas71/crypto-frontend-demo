export function getApiUrl(): string {
  const raw = import.meta.env.VITE_API_URL as string | undefined;
  if (raw?.trim()) return raw.replace(/\/$/, "");
  return "https://crypto-backend-demo.onrender.com";
}

type Json = Record<string, unknown>;

export async function apiFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const base = getApiUrl();
  const url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? "" : "/"}${path}`;
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });
}

export async function parseJson<T>(res: Response): Promise<T & Json> {
  const text = await res.text();
  if (!text) return {} as T & Json;
  try {
    return JSON.parse(text) as T & Json;
  } catch {
    return {} as T & Json;
  }
}
