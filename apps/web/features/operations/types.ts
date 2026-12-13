/**
 * GEÇİCİ tipler (ui-profile B-14). Kartlar HASSAS ADAY VERİSİ taşımaz (yalnız sayaç/durum). Her kart bağımsız yüklenir:
 * bir kartın hatası diğerlerini engellemez (kısmi kesinti).
 */
export type Urgency = "now" | "soon" | "watch";
export type CardState =
  | { status: "ready"; value: string; detail?: string; severity?: "ok" | "warn" | "danger" }
  | { status: "error"; correlationId?: string }
  | { status: "loading" };
export interface OpsCard {
  id: string; title: string; urgency: Urgency;
  state: CardState;
  /** Yönlendirme (organizatör rotası). */
  href?: string; hrefLabel?: string;
}
export interface OpsOverview {
  stage: string;
  cards: OpsCard[];
  /** Aşama için tek birincil eylem (en fazla bir). Kilitliyse eylem yerine kilit açıklaması. */
  primary?: { label: string; href: string } | { locked: true; reason: string; unlocksAt?: string };
}
