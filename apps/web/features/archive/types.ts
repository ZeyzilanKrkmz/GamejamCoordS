/**
 * GEÇİCİ tipler (ui-profile B-15/B-16). Arşiv KİLİTLİ sürümleri gösterir (aktif tema değil). Yazma eylemi yoktur.
 */
export interface ArchivedEvent {
  slug: string; name: string; year: number;
  /** Dondurulan tema ve kural sürümü; metin olarak da gösterilir (renge/stile bağımlı değil). */
  frozen: { themeVersion: string; rulesVersion: string; archivedAt: string };
  themeName?: string;
  results?: Array<{ rank: number; gameTitle: string; teamName: string; gameSlug?: string }>;
  gameCount?: number;
}
export interface GamePageData {
  slug: string; title: string; teamName: string; eventName: string; description?: string;
  /** Ayrı eTLD+1 üzerindeki oyun adresi sunucudan; yoksa oyun oynatılamaz. */
  embedUrl?: string;
}
export type CertificateResult =
  | { state: "valid"; holderName: string; eventName: string; kind: string; issuedAt: string }
  | { state: "revoked"; eventName?: string; revokedAt?: string }
  | { state: "not_found" };
