import type { ApplicationStatus, ScoringCriterion } from "@baun/contracts";
import type { Candidate, Criterion } from "./types";

/** `GET /events/:slug/selection` yanıtı. */
export interface SelectionResponse {
  capacity: number | null;
  priorRejectionBonus: number;
  criteria: ScoringCriterion[];
  criteriaLocked: boolean;
  candidates: Array<{
    id: string; name: string; email: string; studentNo: string; faculty: string; status: ApplicationStatus;
    submittedAt: string | null; scoreCount: number; total: number | null; priorRejected: boolean;
    myScores: Record<string, number> | null; myNote: string | null;
  }>;
}

function toCandidateStatus(c: SelectionResponse["candidates"][number]): Candidate["status"] {
  switch (c.status) {
    case "accepted": case "confirmed": return "primary";
    case "waitlisted": return "waitlist";
    case "rejected": return "rejected";
    case "declined": return "declined";
    default: return c.myScores ? "scored" : c.scoreCount > 0 ? "reviewing" : "new";
  }
}

export function toReview(data: SelectionResponse): { candidates: Candidate[]; criteria: Criterion[] } {
  return {
    criteria: data.criteria.map(({ key, ...c }) => ({ id: key, ...c })),
    // Sıra sunucunundur (ağırlıklı ortalama + bonus); yalnız puanlanmış adaylar sıra numarası alır.
    candidates: data.candidates.map((c, i) => ({
      id: c.id, name: c.name, faculty: c.faculty, submittedAt: c.submittedAt ?? "",
      previouslyRejected: c.priorRejected, status: toCandidateStatus(c),
      rank: c.total === null ? undefined : i + 1, total: c.total,
      myScores: c.myScores ?? undefined, myNote: c.myNote ?? undefined,
    })),
  };
}
