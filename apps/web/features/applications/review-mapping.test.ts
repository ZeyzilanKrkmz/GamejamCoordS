import assert from "node:assert/strict";
import test from "node:test";
import { toReview, type SelectionResponse } from "./review-mapping";

const base = { email: "a@baun.edu.tr", studentNo: "1", faculty: "F", submittedAt: "2026-12-10T10:00:00.000Z", priorRejected: false, myScores: null, myNote: null };
const SELECTION: SelectionResponse = {
  capacity: 2, priorRejectionBonus: 5, criteriaLocked: true,
  criteria: [{ key: "motivasyon", label: "Motivasyon", weight: 100, min: 1, max: 5 }],
  candidates: [
    { ...base, id: "1", name: "A", status: "submitted", scoreCount: 1, total: 80, myScores: { motivasyon: 4 }, myNote: "iyi" },
    { ...base, id: "2", name: "B", status: "submitted", scoreCount: 1, total: 70 },
    { ...base, id: "3", name: "C", status: "submitted", scoreCount: 0, total: null },
    { ...base, id: "4", name: "D", status: "confirmed", scoreCount: 0, total: null },
    { ...base, id: "5", name: "E", status: "declined", scoreCount: 0, total: null },
  ],
};

test("candidates keep server order as rank; status reflects own and others' scoring", () => {
  const { candidates, criteria } = toReview(SELECTION);
  assert.deepEqual(criteria, [{ id: "motivasyon", label: "Motivasyon", weight: 100, min: 1, max: 5 }]);
  assert.deepEqual(candidates.map((c) => [c.status, c.rank]), [["scored", 1], ["reviewing", 2], ["new", undefined], ["primary", undefined], ["declined", undefined]]);
  assert.deepEqual([candidates[0]!.myScores, candidates[0]!.myNote, candidates[0]!.total], [{ motivasyon: 4 }, "iyi", 80]);
});
