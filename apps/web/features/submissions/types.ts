/**
 * GEÇİCİ tipler (ui-profile B-12/B-13). Backend sözleşmesi yok. Son tarih, uzatma, kilit ve durum geçişleri
 * SUNUCUDAN gelir; istemci saatine göre form açılmaz/kapanmaz. Sürümler değişmezdir (yeni yükleme = yeni sürüm).
 */
export type VersionStatus = "scanning" | "rejected" | "processing" | "ready" | "final" | "published";

export interface SubmissionVersion {
  id: string;
  createdAt: string;
  /** İçerik özeti (hash). */
  hash: string;
  sizeBytes: number;
  status: VersionStatus;
  /** Reddedildiyse güvenli, eyleme dönük neden. */
  reason?: string;
}

export interface SubmissionOverview {
  /** Sunucu kaynaklı son tarih ve varsa uzatma. */
  deadlineAt: string;
  extendedUntil?: string;
  /** Kilit kararı sunucunundur (423). */
  locked: boolean;
  lockReason?: string;
  rules: { rulesText: string; accept?: string; maxBytes?: number };
  versions: SubmissionVersion[];
  finalVersionId?: string;
  awaitingOrganizerApproval?: boolean;
}

export type UploadResult =
  | { ok: true; scan: "pending" | "rejected"; reason?: string }
  | { ok: false; kind: "locked" }
  | { ok: false; kind: "error"; correlationId?: string };

export type FinalizeResult = { ok: true } | { ok: false; kind: "locked" } | { ok: false; kind: "error"; correlationId?: string };
export type PreviewResult = { url: string } | { error: true };
