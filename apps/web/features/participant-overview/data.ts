import type { ParticipantOverviewData } from "./types";

export type OverviewResult = { status: "ready"; data: ParticipantOverviewData } | { status: "unavailable" };

/**
 * SÖZLEŞME BEKLİYOR (B-6/B-10): katılımcı özet endpoint'leri yok. Bilerek veri uydurmaz.
 * Bölümler gerçek sistemde bağımsız yüklenir/hata verir (kısmi kesinti).
 */
export async function loadParticipantOverview(_eventSlug: string): Promise<OverviewResult> {
  return { status: "unavailable" };
}
