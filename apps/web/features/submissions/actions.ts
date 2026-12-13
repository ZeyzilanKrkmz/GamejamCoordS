"use server";

import type { FinalizeResult, PreviewResult, UploadResult } from "./types";

/** SÖZLEŞME BEKLİYOR. Bağlanana kadar hiçbir eylem başarı döndürmez (sahte başarı yok). */
export async function uploadVersion(_data: FormData): Promise<UploadResult> { return { ok: false, kind: "error" }; }
export async function finalizeVersion(_versionId: string): Promise<FinalizeResult> { return { ok: false, kind: "error" }; }
export async function requestPreviewUrl(_versionId: string): Promise<PreviewResult> { return { error: true }; }
