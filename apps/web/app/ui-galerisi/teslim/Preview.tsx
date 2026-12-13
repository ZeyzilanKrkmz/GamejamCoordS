"use client";

import { SubmissionPanel } from "@/features/submissions/SubmissionPanel";
import type { SubmissionOverview, SubmissionVersion } from "@/features/submissions/types";

/** YALNIZ önizleme: sunucu cevaplarını taklit eder. */
const V = (id: string, status: SubmissionVersion["status"], extra: Partial<SubmissionVersion> = {}): SubmissionVersion =>
  ({ id, status, createdAt: "2026-12-08T09:00:00Z", hash: "9f2c1ab07de34c5588aa", sizeBytes: 18 * 1048576, ...extra });

const RULES = { rulesText: "ZIP, en fazla 100 MB. Dosya yüklendikten sonra güvenlik taramasından geçer.", accept: ".zip", maxBytes: 100 * 1048576 };

export function overviewFor(durum: string): SubmissionOverview {
  const base: SubmissionOverview = { deadlineAt: "2026-12-14T20:59:00Z", locked: false, rules: RULES, versions: [] };
  switch (durum) {
    case "bos": return base;
    case "tarama": return { ...base, versions: [V("v1", "scanning")] };
    case "ret": return { ...base, versions: [V("v1", "rejected")] };
    case "hazirlaniyor": return { ...base, versions: [V("v1", "processing")] };
    case "uzatma": return { ...base, extendedUntil: "2026-12-15T20:59:00Z", versions: [V("v1", "ready")] };
    case "final": return { ...base, finalVersionId: "v2", versions: [V("v2", "final"), V("v1", "ready")] };
    case "yayin": return { ...base, finalVersionId: "v2", awaitingOrganizerApproval: true, versions: [V("v2", "final"), V("v1", "ready")] };
    case "kilit": return { ...base, locked: true, versions: [V("v1", "ready")] };
    default: return { ...base, versions: [V("v3", "scanning"), V("v2", "ready"), V("v1", "rejected")] };
  }
}

export function SubmissionPreview({ durum, yukleme, finalSonuc, onizleme }: { durum: string; yukleme: string; finalSonuc: string; onizleme: string }) {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  return (
    <SubmissionPanel overview={overviewFor(durum)}
      onUpload={async () => { await wait(900); return yukleme === "kilit" ? { ok: false, kind: "locked" } : yukleme === "hata" ? { ok: false, kind: "error" } : yukleme === "ret" ? { ok: true, scan: "rejected" } : { ok: true, scan: "pending" }; }}
      onFinalize={async () => { await wait(700); return finalSonuc === "kilit" ? { ok: false, kind: "locked" } : finalSonuc === "hata" ? { ok: false, kind: "error", correlationId: "c0ffee-1234" } : { ok: true }; }}
      onPreview={async () => { await wait(300); return onizleme === "ayni" ? { url: "/ui-galerisi" } : { error: true }; }} />
  );
}
