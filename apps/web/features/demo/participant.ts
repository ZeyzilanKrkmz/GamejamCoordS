import type { ParticipantAttendanceData } from "@/features/attendance/types";
import type { ParticipantOverviewData } from "@/features/participant-overview/types";
import type { SubmissionOverview } from "@/features/submissions/types";
import type { ActivityDay, TaskJournalData } from "@/features/task-journal/types";
import type { TeamOverview } from "@/features/teams/types";
import type { TrainingOverview } from "@/features/training/types";

/** YALNIZ demo modu: katılımcı ekranlarının örnek verisi. API yazıldıkça silinir. */
export function demoOverview(slug: string): ParticipantOverviewData {
  return {
    nextAction: { status: "ready", data: { title: "Sıradaki görev hazır", description: "Ana karakter hareketini tamamla ve günlüğe ekle.", href: `/panel/${slug}/gorev-gunlugu?rol=participant`, label: "Göreve git" } },
    attendance: { status: "ready", data: { activeSession: { name: "Unity Temelleri, Oturum 4" }, nextSession: { name: "Oyun Tasarımı, Oturum 5", at: "2026-12-16T07:00:00Z" }, attended: 8, total: 10, ratePercent: 80 } },
    program: { status: "ready", data: [{ id: "p1", title: "Unity Temelleri", startsAt: "2026-12-14T07:00:00Z", endsAt: "2026-12-14T09:00:00Z", location: "Lab 2" }] },
    tasks: { status: "ready", data: { done: 4, total: 9, activeDays: 3, nextTaskTitle: "Karakter hareketi" } },
    team: { status: "ready", data: { name: "Piksel Avcıları", memberCount: 3 } },
    submission: { status: "ready", data: { deadlineAt: "2026-12-20T15:30:00Z", extended: false, state: "none" } },
    activity: { status: "ready", data: [{ id: "a1", at: "2026-12-12T08:10:00Z", text: "Devlog yayımlandı: İlk prototip" }] },
  };
}

export const DEMO_TEAM: TeamOverview = {
  name: "Piksel Avcıları", formation: "formed", formationNote: "Takımın kuruldu.",
  members: [{ id: "u1", name: "Deniz Arslan", role: "Tasarım", isYou: true }, { id: "u2", name: "Elif Kaya", role: "Kod" }, { id: "u3", name: "Can Demir", role: "Ses" }],
  creative: { themeState: "locked" },
};

export const DEMO_SUBMISSION: SubmissionOverview = {
  deadlineAt: "2026-12-20T15:30:00Z", locked: false,
  rules: { rulesText: "Oyunu tek bir ZIP olarak yükle. Her yükleme yeni bir sürümdür.", accept: ".zip", maxBytes: 200 * 1048576 },
  versions: [{ id: "v1", createdAt: "2026-12-12T18:00:00Z", hash: "demo0f3a9c", sizeBytes: 18 * 1048576, status: "ready" }],
};

export const DEMO_TRAINING: TrainingOverview = {
  sessions: [
    { id: "s1", title: "Unity'ye giriş", startsAt: "2026-12-09T15:00:00Z", location: "Lab 2", status: "done", attendance: "present" },
    { id: "s2", title: "Oyun tasarımı temelleri", startsAt: "2026-12-16T15:00:00Z", location: "Lab 2", status: "upcoming" },
  ],
  materials: [{ id: "m1", title: "Unity başlangıç notları", kind: "other", state: "published", href: "/demo/unity-baslangic-notlari.md" },
    { id: "m2", title: "Oyun tasarım belgesi şablonu", kind: "other", state: "published", href: "/demo/tasarim-belgesi-sablonu.md" },
    { id: "m3", title: "Etkinlik kuralları", kind: "other", state: "published", href: "/demo/etkinlik-kurallari.md" }],
  qa: [{ id: "q1", question: "Hangi Unity sürümü kullanılacak?", askedAt: "2026-12-09T10:00:00Z", answer: "Duyuruda belirtilen LTS sürümü." }],
};

export const DEMO_ATTENDANCE: ParticipantAttendanceData = {
  attended: 8, total: 10, ratePercent: 80,
  sessions: [
    { id: "s1", name: "Unity Temelleri, Oturum 3", at: "2026-12-11T07:00:00Z", status: "present" },
    { id: "s2", name: "Oyun Tasarımı, Oturum 2", at: "2026-12-10T07:00:00Z", status: "excused" },
    { id: "s3", name: "Oyun Tasarımı, Oturum 5", at: "2026-12-16T07:00:00Z", status: "upcoming" },
  ],
};

function demoDays(): ActivityDay[] {
  const start = Date.UTC(2026, 10, 16);
  const today = Date.UTC(2026, 11, 13);
  return Array.from({ length: 56 }, (_, i) => {
    const time = start + i * 86_400_000;
    const n = time > today ? 0 : (i * 7 + 3) % 5;
    return { date: new Date(time).toISOString().slice(0, 10), level: n as ActivityDay["level"], tasks: Math.min(n, 2), devlogs: n > 1 ? 1 : 0, attendance: n > 2 ? 1 : 0, milestones: n === 4 ? 1 : 0, isFuture: time > today };
  });
}

export function demoJournal(): TaskJournalData {
  const days = demoDays();
  return {
    summary: { status: "ready", data: { eventDay: 3, eventDays: 14, tasksDone: 4, tasksTotal: 9, activeDays: 3, nextMilestone: "Prototip teslimi" } },
    today: { status: "ready", data: [
      { id: "q1", title: "Karakter hareketi", goal: "Oyuncu karakteri sağa sola hareket etsin.", scope: "personal", status: "ready" },
      { id: "q2", title: "Menü ekranı", goal: "Ana menü, ayarlar ve çıkış.", scope: "team", status: "in_progress", steps: { done: 2, total: 5 } },
      { id: "q3", title: "Final cilası", scope: "team", status: "locked", unlockHint: "Prototip görevleri tamamlanınca açılır." },
    ] },
    journal: { status: "ready", data: [
      { id: "j1", at: "2026-12-12T08:10:00Z", kind: "devlog", title: "İlk prototip", actor: "Sen", visibility: "team" },
      { id: "j2", at: "2026-12-11T16:40:00Z", kind: "task_done", title: "Menü taslağı", actor: "Elif Kaya", visibility: "team" },
    ] },
    activity: { status: "ready", range: { days, totals: { activeDays: days.filter((d) => d.level > 0).length, tasks: 18, devlogs: 9, attendance: 8 } } },
  };
}
