/**
 * GEÇİCİ görünüm tipleri (ui-profile B-10). Backend sözleşmesi yok; alanlar sunucu şeması değildir.
 * UI puan/yoğunluk HESAPLAMAZ: `level` ve toplamlar sunucunun özetlediği yetkili veridir.
 */
export type TaskStatus = "locked" | "ready" | "in_progress" | "in_review" | "done" | "expired" | "cancelled";

export interface Quest {
  id: string;
  title: string;
  goal?: string;
  scope: "personal" | "team";
  status: TaskStatus;
  dueAt?: string;
  /** Kilitliyse: kilit nedeni ve açılma koşulu (metinle). */
  unlockHint?: string;
  /** Yalnız gerçek, ölçülebilir alt adımlar varsa. */
  steps?: { done: number; total: number };
  action?: { label: string; href: string };
  evidenceHref?: string;
}

export type JournalKind = "task_done" | "devlog" | "attendance" | "milestone";
export interface JournalEntry {
  id: string; at: string; kind: JournalKind; title: string;
  actor: string; taskTitle?: string; visibility: "me" | "team"; evidenceHref?: string;
}

export interface JournalSummary {
  eventDay: number; eventDays: number;
  tasksDone: number; tasksTotal: number;
  activeDays: number;
  nextMilestone?: string;
}

export interface ActivityDay {
  /** YYYY-MM-DD (Türkiye günü, sunucu normalize eder). Tarayıcı saat dilimiyle yorumlanmaz. */
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
  tasks: number; devlogs: number; attendance: number; milestones: number;
  isFuture: boolean;
}

export interface ActivityRange {
  days: ActivityDay[];
  totals: { activeDays: number; tasks: number; devlogs: number; attendance: number };
}

export type ActivityGridState =
  | { status: "loading" }
  | { status: "no-range" }
  | { status: "empty-range" }
  | { status: "ready"; range: ActivityRange }
  | { status: "partial-cache"; range: ActivityRange; updatedAt: string }
  | { status: "error"; correlationId?: string };

export type JournalSection<T> =
  | { status: "loading" } | { status: "ready"; data: T } | { status: "empty" } | { status: "error"; correlationId?: string };

export interface TaskJournalData {
  summary: JournalSection<JournalSummary>;
  today: JournalSection<Quest[]>;
  journal: JournalSection<JournalEntry[]>;
  activity: ActivityGridState;
}

export type JournalView = "bugun" | "gunluk" | "katki";
export type JournalScope = "ben" | "takim";
