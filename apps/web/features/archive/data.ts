import { DEMO_ARCHIVE, demoCertificate, demoGame } from "@/features/demo/public";
import { isDemoMode } from "@/lib/demo-mode";
import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { ArchivedEvent, CertificateResult, GamePageData } from "./types";

/** SÖZLEŞME BEKLİYOR. Demo modu dışında veri uydurmaz. */
export async function loadArchive(): Promise<Result<ArchivedEvent[]>> {
  return isDemoMode() ? { status: "ready", data: DEMO_ARCHIVE } : unavailable();
}
export async function loadGame(slug: string): Promise<Result<GamePageData | null>> {
  return isDemoMode() ? { status: "ready", data: demoGame(slug) } : unavailable();
}
export async function verifyCertificate(code: string): Promise<Result<CertificateResult>> {
  return isDemoMode() ? { status: "ready", data: demoCertificate(code) } : unavailable();
}
