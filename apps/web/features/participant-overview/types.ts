/**
 * GEÇİCİ görünüm tipleri (ui-profile B-6/B-10). Backend sözleşmesi yok; alanlar sunucu şeması değildir.
 * Oranlar, yüzdeler ve "sıradaki eylem" önceliklendirmesi sunucudan gelir; UI hesaplamaz/uydurmaz.
 */
export type Section<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "empty" }
  | { status: "error"; correlationId?: string };

export interface NextAction { title: string; description?: string; href: string; label: string }

export interface AttendanceSummary {
  activeSession?: { name: string };
  nextSession?: { name: string; at: string };
  attended: number;
  total: number;
  /** Sunucunun verdiği yüzde. */
  ratePercent: number;
}

export interface ProgramItem { id: string; title: string; startsAt: string; endsAt?: string; location?: string }

export interface TaskSummary { done: number; total: number; activeDays: number; nextTaskTitle?: string }

export interface TeamSummary { name: string; memberCount: number }

export type SubmissionState = "none" | "scanning" | "ready" | "final" | "locked";
export interface SubmissionSummary { deadlineAt: string; extended: boolean; state: SubmissionState }

export interface ActivityEntry { id: string; at: string; text: string }

export interface ParticipantOverviewData {
  nextAction: Section<NextAction>;
  attendance: Section<AttendanceSummary>;
  program: Section<ProgramItem[]>;
  tasks: Section<TaskSummary>;
  team: Section<TeamSummary>;
  submission: Section<SubmissionSummary>;
  activity: Section<ActivityEntry[]>;
}
