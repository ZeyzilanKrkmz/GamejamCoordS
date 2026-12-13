import type { LifecycleStage, RoleKey } from "./types";

/** Kullanıcı etiketi ↔ kod enum'u burada ayrılır (09 §3). Enum anahtarları geçicidir (B-8). */
export const STAGE_LABEL: Record<LifecycleStage, string> = {
  draft: "Taslak",
  applications: "Başvuru",
  selection: "Seçim",
  admission: "Kabul ve Onay",
  camp: "Eğitim Kampı",
  jam: "Game Jam",
  judging: "Jüri",
  results: "Sonuç",
  completed: "Tamamlandı",
  archived: "Arşiv",
};

export const ROLE_LABEL: Record<RoleKey, string> = {
  applicant: "Başvuru sahibi",
  participant: "Katılımcı",
  instructor: "Eğitmen",
  assistant_instructor: "Yardımcı eğitmen",
  jury: "Jüri",
  organizer: "Organizatör",
  system_admin: "Sistem yöneticisi",
};
