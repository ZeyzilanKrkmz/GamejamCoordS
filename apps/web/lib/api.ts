import { cookies } from "next/headers";

export type ApiResult =
  | { kind: "ok"; data: unknown }
  | { kind: "unauthorized" }
  | { kind: "forbidden" }
  | { kind: "error" };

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
    return { kind: "ok", data: await res.json() };
  } catch (error) {
    console.error(`API çağrısı başarısız: ${path}`, error instanceof Error ? error.name : "unknown");
    return { kind: "error" };
  }
}
