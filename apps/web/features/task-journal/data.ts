import type { JournalScope, TaskJournalData } from "./types";

export type JournalResult = { status: "ready"; data: TaskJournalData } | { status: "unavailable" };

/**
 * SÖZLEŞME BEKLİYOR (B-10): görev/devlog/katkı özeti endpoint'leri yok. Bilerek veri uydurmaz.
 * `scope` (ben/takım) yetkisi sunucuda doğrulanmalıdır; UI yalnız ister.
 */
export async function loadTaskJournal(_eventSlug: string, _scope: JournalScope): Promise<JournalResult> {
  return { status: "unavailable" };
}
