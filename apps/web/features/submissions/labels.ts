import type { BadgeTone } from "@/ui";
import type { VersionStatus } from "./types";

/** Metinler 09 §8. İstemci olmayan dosya (sunucu bileşenleri de kullanır). */
export const VERSION_LABEL: Record<VersionStatus, { text: string; tone: BadgeTone }> = {
  scanning: { text: "Güvenlik taraması sürüyor", tone: "info" },
  rejected: { text: "Dosya kabul edilmedi", tone: "danger" },
  processing: { text: "Oyun sürümü hazırlanıyor", tone: "info" },
  ready: { text: "Ön izlemeye hazır", tone: "success" },
  final: { text: "Jüri için kesinleştirildi", tone: "success" },
  published: { text: "Oyun yayınlandı", tone: "success" },
};
