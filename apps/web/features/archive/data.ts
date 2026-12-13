import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { ArchivedEvent, CertificateResult, GamePageData } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadArchive(): Promise<Result<ArchivedEvent[]>> { return unavailable(); }
export async function loadGame(_slug: string): Promise<Result<GamePageData | null>> { return unavailable(); }
export async function verifyCertificate(_code: string): Promise<Result<CertificateResult>> { return unavailable(); }
