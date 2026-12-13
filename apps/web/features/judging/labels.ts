import type { BadgeTone } from "@/ui";
import type { Assignment } from "./types";

/** Durum renk dışında METİNLE de verilir. Mor jüri bağlamı durum rengi değildir. */
export const ASSIGNMENT_STATUS: Record<Assignment["status"], { text: string; tone: BadgeTone }> = {
  todo: { text: "Puanlanmadı", tone: "neutral" },
  draft: { text: "Taslak", tone: "warning" },
  submitted: { text: "Teslim edildi", tone: "success" },
};
