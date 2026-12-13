/**
 * GEÇİCİ tipler (ui-profile B-14). Denetim ayrıntısında İÇ SİSTEM VERİSİ (SQL, stack, token, dosya yolu) bulunmaz.
 * Sistem yöneticisi aday puanlama/jüri alanlarını görmez (görev ayrılığı).
 */
export interface SystemUser { id: string; name: string; email: string; active: boolean; lastSeenAt?: string }
export interface AuditEntry { id: string; at: string; actor: string; eventName?: string; action: string; resource: string; correlationId: string }
export interface AuditFilters { kisi?: string; etkinlik?: string; eylem?: string; kaynak?: string; kod?: string }
export interface AuditPage { entries: AuditEntry[]; total: number; page: number; pageCount: number }
export type ServiceHealth = "up" | "degraded" | "down";
export interface ServiceStatusItem { id: string; name: string; health: ServiceHealth; checkedAt: string; note?: string }
export type SetActiveResult = { ok: true } | { ok: false; kind: "forbidden" } | { ok: false; kind: "error"; correlationId?: string };
