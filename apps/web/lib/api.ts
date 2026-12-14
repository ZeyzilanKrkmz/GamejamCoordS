import { cookies } from "next/headers";

export type ApiResult =
  | { kind: "ok"; data: unknown }
  | { kind: "unauthorized" }
  | { kind: "forbidden" }
  | { kind: "error" };

export interface ApiResponse {
  /** Ağ hatası veya zaman aşımında 0. */
  status: number;
  body: { code?: string; message?: string; details?: unknown; [key: string]: unknown } | null;
}

/** Yazma istekleri: oturum çerezini iletir; durum kodunu ve gövdeyi çağırana bırakır. Yeniden denemez. */
export async function apiSend(method: "POST" | "PUT", path: string, body?: unknown): Promise<ApiResponse> {
  const cookie = (await cookies()).toString();
  const form = body instanceof FormData;
  try {
    const res = await fetch(`${process.env.API_URL}/api/v1${path}`, {
      method,
      headers: form || body === undefined ? { cookie } : { cookie, "content-type": "application/json" },
      body: form ? body : body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(form ? 30_000 : 8000),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  } catch (error) {
    console.error(`API çağrısı başarısız: ${method} ${path}`, error instanceof Error ? error.name : "unknown");
    return { status: 0, body: null };
  }
}

/** Oturum çerezini ileterek API'yi çağırır (yalnız sunucu). Yanıt şemasını çağıran doğrular. */
export async function apiGet(path: string): Promise<ApiResult> {
  const cookie = (await cookies()).toString();
  try {
    const res = await fetch(`${process.env.API_URL}/api/v1${path}`, {
      headers: { cookie }, cache: "no-store", signal: AbortSignal.timeout(4000),
    });
    if (res.status === 401) return { kind: "unauthorized" };
    if (res.status === 403 || res.status === 404) return { kind: "forbidden" };
    if (!res.ok) return { kind: "error" };
    // Nest `null` dönüşünü boş gövdeyle yanıtlar.
    const text = await res.text();
    return { kind: "ok", data: text ? JSON.parse(text) : null };
  } catch (error) {
    console.error(`API çağrısı başarısız: ${path}`, error instanceof Error ? error.name : "unknown");
    return { kind: "error" };
  }
}
