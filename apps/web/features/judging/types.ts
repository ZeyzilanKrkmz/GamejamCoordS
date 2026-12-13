/**
 * GEÇİCİ tipler (ui-profile B-12/B-14). Jüri yalnız KENDİ kayıtlarını alır (jury_id = me); başka jürinin puanı
 * sonuç açıklanana kadar istemciye gelmez. Ağırlık ve aralık sunucuda doğrulanır; istemci yalnız ergonomi.
 */
export interface Assignment {
  id: string; gameTitle: string; teamName?: string;
  status: "todo" | "draft" | "submitted";
  /** Teslim edilmiş puanlar için kilit sunucudan. */
  updatedAt?: string;
}
export interface JudgeCriterion { id: string; label: string; description?: string; weight: number; min: number; max: number }
export interface ScoreSheet {
  assignmentId: string; gameTitle: string; criteria: JudgeCriterion[];
  scores: Record<string, number>; comment?: string;
  status: "draft" | "submitted"; submittedAt?: string;
  /** Oyunun ön izleme adresi İSTEK ANINDA alınır; burada tutulmaz. */
  previewAvailable: boolean;
}
export type DraftResult = { ok: true; savedAt: string } | { ok: false; correlationId?: string };
export type SubmitScoreResult =
  | { ok: true }
  | { ok: false; kind: "validation"; fieldErrors: Record<string, string> }
  | { ok: false; kind: "locked" }
  | { ok: false; kind: "forbidden" }
  | { ok: false; kind: "error"; correlationId?: string };
export type PreviewResult = { url: string } | { error: true };
