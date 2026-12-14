/** GEÇİCİ tipler (ui-profile B-10). Program, materyal ve S/C sözleşmesi yok. */
export interface TrainingSession {
  id: string; title: string; startsAt: string; endsAt?: string; location?: string;
  /** Oturum durumu sunucudan gelir. */
  status: "upcoming" | "live" | "done" | "cancelled";
  attendance?: "present" | "absent" | "unknown";
}
export interface Material {
  id: string; title: string; kind: "pdf" | "link" | "video" | "other";
  /** Materyal henüz yayınlanmadıysa gizli; yayın zamanı sunucudan. */
  state: "published" | "scanning" | "unavailable";
  sizeBytes?: number;
  /** İndirme adresi (varsa). */
  href?: string;
}
export interface QaItem { id: string; question: string; askedAt: string; answer?: string; answeredAt?: string }
export interface TrainingOverview { sessions: TrainingSession[]; materials: Material[]; qa: QaItem[] }
