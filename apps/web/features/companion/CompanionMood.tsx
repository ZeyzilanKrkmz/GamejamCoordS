"use client";

import { useCompanionMood } from "./CompanionProvider";

/** Sunucu sayfasından dinozorun taban durumunu belirler (ör. boş günlük/arşiv → uyku). Görsel çıktısı yoktur. */
export function CompanionMood({ mood }: { mood: "idle" | "sleep" | "run" }) {
  useCompanionMood(mood);
  return null;
}
