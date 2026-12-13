/**
 * GEÇİCİ (PROVISIONAL) görünüm tipleri. Backend sözleşmesi (packages/contracts) yok;
 * ui-profile.md B-6/B-7/B-8 kapanınca bu dosya contracts'tan türetilen tiplerle değiştirilir.
 * Hiçbir alan sunucu şeması olarak varsayılmamalıdır.
 */
export type RoleKey =
  | "applicant" | "participant" | "instructor" | "assistant_instructor"
  | "jury" | "organizer" | "system_admin";

export type LifecycleStage =
  | "draft" | "applications" | "selection" | "admission" | "camp"
  | "jam" | "judging" | "results" | "completed" | "archived";

export interface CriticalDateInfo { label: string; at: string /* ISO 8601 */ }

export interface LobbyEvent {
  id: string;
  slug: string;
  name: string;
  year: number;
  stage: LifecycleStage;
  /** Sunucunun doğruladığı roller; istemci rol eklemez. */
  roles: RoleKey[];
  nextCriticalDate?: CriticalDateInfo;
  pendingCount: number;
  lastVisited?: boolean;
  accessExpiresAt?: string;
}

/** Workspace kabuğunun ihtiyacı (06 §7). Hassas aday verisi/özel not/jüri puanı/açıklanmamış tema içermez. */
/** Aktif yoklama özeti (hızlı eylem için). GEÇİCİ; tipin sahibi features/attendance (B-11). */
export type AttendanceQuickState =
  | { state: "closed"; nextSession?: { name: string; at: string } }
  | { state: "active"; sessionName: string }
  | { state: "joined"; sessionName: string; at: string };

export interface SwitcherEvent {
  slug: string; name: string; year: number; stage: LifecycleStage; roles: RoleKey[];
}

export interface EventWorkspaceContext {
  event: Pick<LobbyEvent, "id" | "slug" | "name" | "year" | "stage">;
  activeRole: RoleKey;
  roles: RoleKey[];
  criticalDate?: CriticalDateInfo;
  /** Sunucunun bu rol için izin verdiği alan segmentleri (görünümü düzenler; erişim her API çağrısında Policy ile doğrulanır). */
  allowedAreas: string[];
  /** Sekme sayaçları; yalnız anlamlı ve güncel veri varsa gönderilir. */
  tabCounts?: Record<string, number>;
  /** Kullanıcının erişebildiği etkinlikler ve etkinlik başına roller. */
  switcherEvents: SwitcherEvent[];
  /** Yoklama hızlı eylemi için özet; yoksa hızlı eylem gösterilmez. */
  attendance?: AttendanceQuickState;
}
