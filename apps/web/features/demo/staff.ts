import type { ApplicantStatus, Candidate, Criterion, FormVersion } from "@/features/applications/types";
import type { InstructorSessionData } from "@/features/attendance/types";
import type { Assignment, ScoreSheet } from "@/features/judging/types";
import type { OpsOverview } from "@/features/operations/types";
import type { PayrollResponse } from "@/features/payroll/mapping";
import type { SelectionResponse } from "@/features/applications/review-mapping";

/** YALNIZ demo modu: aday, eğitmen, jüri ve organizatör ekranlarının örnek verisi. */
export const DEMO_FORM: FormVersion = {
  id: "demo-form",
  steps: [{ id: "s1", title: "Kendini tanıt", fields: [
    { id: "motivation", label: "Neden katılmak istiyorsun?", type: "textarea", required: true, maxLength: 600 },
    { id: "experience", label: "Oyun geliştirme deneyimin", type: "text", required: false, maxLength: 120 },
  ] }],
  transcript: { required: true, rulesText: "PDF biçiminde güncel transkript.", accept: ".pdf", maxBytes: 5 * 1048576 },
};

export const DEMO_APPLICANT_STATUS: ApplicantStatus = { stage: "in_review", submittedAt: "2026-12-10T09:00:00Z", transcript: "clean" };

export const DEMO_SELECTION: SelectionResponse = {
  capacity: 30, priorRejectionBonus: 5, criteriaLocked: false,
  criteria: [{ key: "motivasyon", label: "Motivasyon", weight: 50, min: 0, max: 10 }, { key: "deneyim", label: "Deneyim", weight: 50, min: 0, max: 10 }],
  candidates: [],
};

export const DEMO_CANDIDATES: { candidates: Candidate[]; criteria: Criterion[] } = {
  candidates: [
    { id: "a1", name: "Elif Kaya", faculty: "Mühendislik Fakültesi", submittedAt: "2026-12-08T08:00:00Z", status: "reviewing" },
    { id: "a2", name: "Can Demir", faculty: "Güzel Sanatlar Fakültesi", submittedAt: "2026-12-07T10:00:00Z", status: "primary", rank: 1 },
    { id: "a3", name: "Zeynep Şahin", submittedAt: "2026-12-06T10:00:00Z", status: "waitlist", rank: 2 },
  ],
  criteria: [{ id: "c1", label: "Motivasyon", weight: 50, min: 0, max: 10 }, { id: "c2", label: "Deneyim", weight: 50, min: 0, max: 10 }],
};

export function demoSession(): InstructorSessionData {
  return {
    sessionName: "Unity Temelleri, Oturum 4", status: "open",
    qr: { value: "DEMO-QR-GECERSIZ", expiresAt: new Date(Date.now() + 60_000).toISOString() },
    presentCount: 2, expectedCount: 3,
    attendees: [
      { userId: "u1", name: "Elif Kaya", status: "present", at: "2026-12-13T07:02:00Z" },
      { userId: "u2", name: "Can Demir", status: "present", at: "2026-12-13T07:05:00Z" },
      { userId: "u3", name: "Barış Yıldız", status: "absent" },
    ],
  };
}

export const DEMO_ASSIGNMENTS: Assignment[] = [
  { id: "a1", gameTitle: "Tersine Dünya", teamName: "Piksel Avcıları", status: "submitted", updatedAt: "2026-12-12T11:30:00Z" },
  { id: "a2", gameTitle: "Zıpla", teamName: "Gece Ekibi", status: "todo" },
];

export function demoScoreSheet(assignmentId: string): ScoreSheet {
  const game = DEMO_ASSIGNMENTS.find((a) => a.id === assignmentId) ?? DEMO_ASSIGNMENTS[0]!;
  return {
    assignmentId: game.id, gameTitle: game.gameTitle, status: "draft", scores: {}, previewAvailable: false,
    criteria: [{ id: "fun", label: "Oynanış", weight: 40, min: 0, max: 10 }, { id: "art", label: "Görsel ve ses", weight: 30, min: 0, max: 10 }, { id: "theme", label: "Temaya uyum", weight: 30, min: 0, max: 10 }],
  };
}

export function demoOperations(slug: string): OpsOverview {
  const href = (area: string) => `/panel/${slug}/${area}?rol=organizer`;
  return {
    stage: "game_jam",
    primary: { label: "Başvuruları değerlendir", href: href("basvurular") },
    cards: [
      { id: "p", title: "Bekleyen başvuru kararı", urgency: "now", state: { status: "ready", value: "3", severity: "warn" }, href: href("basvurular"), hrefLabel: "Başvurulara git" },
      { id: "y", title: "Yoklama durumu", urgency: "soon", state: { status: "ready", value: "%80 · 8/10 oturum", severity: "ok" } },
      { id: "j", title: "Jüri ilerlemesi", urgency: "watch", state: { status: "ready", value: "1/2 teslim" } },
    ],
  };
}

export function demoPayroll(): PayrollResponse {
  return {
    summary: { userId: "u1", name: "Deniz Arslan", accruedMinor: 30000, paidMinor: 10000, balanceMinor: 20000 },
    entries: [
      { id: "h1", kind: "accrual", training: "Unity Temelleri", minutes: 120, rateMinor: 15000, amountMinor: 30000, reason: null, createdAt: "2026-12-10T12:00:00Z" },
      { id: "h2", kind: "payment", training: null, minutes: 0, rateMinor: null, amountMinor: -10000, reason: "Havale", createdAt: "2026-12-12T12:00:00Z" },
    ],
  };
}
