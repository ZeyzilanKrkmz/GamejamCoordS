import assert from "node:assert/strict";
import test from "node:test";
import { toInstructorSession, toJoinOutcome, toMutationResult, toParticipantData, toParticipantQuick, toStaffQuick } from "./mapping";

const AT = "2026-12-14T09:00:00.000Z";

test("participant quick action: unjoined open session wins, then joined, then closed with next training", () => {
  const joined = { sessionId: "s1", title: "Unity", joinedAt: AT };
  const open = { sessionId: "s2", title: "Level", joinedAt: null };
  assert.deepEqual(toParticipantQuick({ sessions: [joined, open], next: null }), { state: "active", sessionName: "Level" });
  assert.deepEqual(toParticipantQuick({ sessions: [joined], next: null }), { state: "joined", sessionName: "Unity", at: AT });
  assert.deepEqual(toParticipantQuick({ sessions: [], next: { title: "Ses", startsAt: AT } }), { state: "closed", nextSession: { name: "Ses", at: AT } });
  assert.deepEqual(toParticipantQuick({ sessions: [], next: null }), { state: "closed" });
});

test("staff quick action reflects whether a manageable session is open", () => {
  assert.deepEqual(toStaffQuick({ sessions: [], trainings: [] }), { state: "closed" });
  const s = { sessionId: "s1", trainingId: "t1", title: "Unity", closesAt: AT, presentCount: 0, expectedCount: 3 };
  assert.deepEqual(toStaffQuick({ sessions: [s], trainings: [] }), { state: "active", sessionName: "Unity" });
});

test("history: a still-open unjoined session is not reported as absent; newest first", () => {
  const data = toParticipantData(
    { total: 4, attended: 1, percent: 25, sessions: [
      { sessionId: "a", training: "Unity", openedAt: "2026-12-10T09:00:00.000Z", status: "present" },
      { sessionId: "b", training: "Level", openedAt: "2026-12-11T09:00:00.000Z", status: null },
      { sessionId: "c", training: "Ses", openedAt: AT, status: null },
      { sessionId: "d", training: "Menü", openedAt: "2026-12-09T09:00:00.000Z", status: "excused" },
    ] },
    new Set(["c"]),
  );
  assert.deepEqual(data.sessions.map((s) => [s.id, s.status]), [["c", "open"], ["b", "absent"], ["a", "present"], ["d", "excused"]]);
  assert.deepEqual([data.attended, data.total, data.ratePercent], [1, 4, 25]);
  assert.equal(toParticipantData({ total: 0, attended: 0, percent: null, sessions: [] }, new Set()).ratePercent, null);
});

test("instructor session merges records and absentees; the QR expiry comes from the server's TTL", () => {
  const data = toInstructorSession(
    "Unity",
    { qr: "baun-att.x", code: "012345", expiresInSeconds: 30 },
    { records: [{ userId: "u2", name: "Zeynep", method: "qr", status: "present", at: AT }, { userId: "u3", name: "Veli", method: "manual", status: "excused", at: AT }], absent: [{ userId: "u1", name: "Ali" }] },
    Date.parse(AT),
  );
  assert.deepEqual(data.qr, { value: "baun-att.x", code: "012345", expiresAt: "2026-12-14T09:00:30.000Z" });
  assert.deepEqual([data.status, data.presentCount, data.expectedCount], ["open", 1, 3]);
  assert.deepEqual(data.attendees, [
    { userId: "u1", name: "Ali", status: "absent" },
    { userId: "u3", name: "Veli", status: "excused" },
    { userId: "u2", name: "Zeynep", status: "present", at: AT },
  ]);
  assert.equal(toInstructorSession("Unity", null, { records: [], absent: [] }, 0).qr, null);
});

test("check-in outcomes follow the server decision; anything unexpected is never a success", () => {
  const out = (status: number, body: Record<string, unknown> | null) => toJoinOutcome({ status, body });
  assert.deepEqual(out(201, { ok: true, sessionName: "Unity", at: AT }), { kind: "success", sessionName: "Unity", at: AT });
  assert.deepEqual(out(409, { code: "already_checked_in", firstAt: AT }), { kind: "duplicate", firstAt: AT });
  assert.deepEqual(out(409, { code: "code_expired" }), { kind: "expired" });
  assert.deepEqual(out(409, { code: "status_overridden" }), { kind: "overridden" });
  assert.deepEqual(out(409, { code: "session_closed" }), { kind: "closed" });
  assert.deepEqual(out(409, { code: "wrong_phase" }), { kind: "closed" });
  assert.deepEqual(out(400, { code: "invalid_code" }), { kind: "invalid" });
  assert.deepEqual(out(400, { code: "validation_failed" }), { kind: "invalid" });
  assert.deepEqual(out(429, { code: "rate_limited" }), { kind: "rate_limited" });
  assert.deepEqual(out(201, null), { kind: "unavailable" });
  assert.deepEqual(out(500, { code: "internal" }), { kind: "unavailable" });
  assert.deepEqual(out(0, null), { kind: "unavailable" });
});

test("mutations succeed only on 2xx; 4xx messages are shown, server errors are not", () => {
  assert.deepEqual(toMutationResult({ status: 201, body: { sessionId: "x" } }), { ok: true });
  assert.deepEqual(toMutationResult({ status: 409, body: { message: "Zaten açık." } }), { ok: false, message: "Zaten açık." });
  assert.deepEqual(toMutationResult({ status: 500, body: { message: "iç hata" } }), { ok: false, message: undefined });
  assert.deepEqual(toMutationResult({ status: 0, body: null }), { ok: false, message: undefined });
});
