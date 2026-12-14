"use server";

import { isOfflineDemo } from "@/lib/demo-mode";
import type { FinalizeResult, PreviewResult, UploadResult } from "./types";

/** SÖZLEŞME BEKLİYOR. Bağlanana kadar hiçbir eylem başarı döndürmez (API'siz demo hariç). */
export async function uploadVersion(_data: FormData): Promise<UploadResult> {
  return isOfflineDemo() ? { ok: true, scan: "pending" } : { ok: false, kind: "error" };
}
export async function finalizeVersion(_versionId: string): Promise<FinalizeResult> {
  return isOfflineDemo() ? { ok: true } : { ok: false, kind: "error" };
}
export async function requestPreviewUrl(_versionId: string): Promise<PreviewResult> {
  return isOfflineDemo() ? { url: "/demo/ornek-oyun.html" } : { error: true };
}
