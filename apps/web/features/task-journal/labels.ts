import type { BadgeTone } from "@/ui";
import type { JournalKind, TaskStatus } from "./types";

/** Backend durumuyla birebir eşleşme B-10'da doğrulanacak; kullanıcı etiketleri 09 §7. */
export const STATUS_LABEL: Record<TaskStatus, { text: string; tone: BadgeTone }> = {
  locked: { text: "Kilitli", tone: "locked" },
  ready: { text: "Hazır", tone: "info" },
  in_progress: { text: "Devam ediyor", tone: "warning" },
  in_review: { text: "İncelemede", tone: "info" },
  done: { text: "Tamamlandı", tone: "success" },
  expired: { text: "Süresi doldu", tone: "danger" },
  cancelled: { text: "İptal edildi", tone: "neutral" },
};

export const KIND_LABEL: Record<JournalKind, string> = {
  task_done: "Görev tamamlandı",
  devlog: "Devlog",
  attendance: "Yoklama",
  milestone: "Kilometre taşı",
};
