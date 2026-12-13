"use client";

import { ScoringForm } from "@/features/judging/ScoringForm";
import type { ScoreSheet } from "@/features/judging/types";

/** YALNIZ önizleme: sunucu cevaplarını taklit eder. */
const CRITERIA = [
  { id: "c1", label: "Oynanış", description: "Mekanik tutarlılık ve eğlence.", weight: 3, min: 1, max: 10 },
  { id: "c2", label: "Tema kullanımı", weight: 2, min: 1, max: 10 },
  { id: "c3", label: "Görsel ve ses", weight: 1, min: 1, max: 10 },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function ScoringPreview({ durum, taslak, teslim, onizleme }: { durum: string; taslak: string; teslim: string; onizleme: string }) {
  const sheet: ScoreSheet = {
    assignmentId: "a1", gameTitle: "Tersine Dünya", criteria: CRITERIA, previewAvailable: true,
    scores: durum === "taslak" ? { c1: 8, c2: 6 } : durum === "teslim" ? { c1: 8, c2: 6, c3: 9 } : {},
    comment: durum === "teslim" ? "Güçlü bir fikir." : undefined,
    status: durum === "teslim" ? "submitted" : "draft",
    submittedAt: durum === "teslim" ? "2026-12-16T11:30:00Z" : undefined,
  };
  return (
    <ScoringForm sheet={sheet}
      onSaveDraft={async () => { await wait(500); return taslak === "hata" ? { ok: false, correlationId: "c0ffee-1234" } : { ok: true, savedAt: "2026-12-16T10:00:00Z" }; }}
      onSubmit={async () => {
        await wait(700);
        if (teslim === "dogrulama") return { ok: false, kind: "validation", fieldErrors: { c1: "Puan aralık dışında (sunucu)." } };
        if (teslim === "kilit") return { ok: false, kind: "locked" };
        if (teslim === "yetki") return { ok: false, kind: "forbidden" };
        if (teslim === "hata") return { ok: false, kind: "error", correlationId: "c0ffee-1234" };
        return { ok: true };
      }}
      onPreview={async () => { await wait(300); return onizleme === "ayni" ? { url: "/ui-galerisi" } : { error: true }; }} />
  );
}
