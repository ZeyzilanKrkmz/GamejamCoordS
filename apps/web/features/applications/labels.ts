import type { BadgeTone } from "@/ui";
import type { Candidate } from "./types";

/** İstemci olmayan dosya: sunucu bileşenleri de kullanır ("use client" dosyasından değer içe aktarılamaz). */
export const CANDIDATE_STATUS: Record<Candidate["status"], { text: string; tone: BadgeTone }> = {
  new: { text: "Yeni", tone: "neutral" },
  reviewing: { text: "İnceleniyor", tone: "info" },
  scored: { text: "Puanlandı", tone: "info" },
  primary: { text: "Asil", tone: "success" },
  waitlist: { text: "Yedek", tone: "warning" },
  rejected: { text: "Ret", tone: "danger" },
  declined: { text: "Vazgeçti", tone: "neutral" },
};
