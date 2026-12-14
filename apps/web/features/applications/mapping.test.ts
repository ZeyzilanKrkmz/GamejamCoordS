import assert from "node:assert/strict";
import test from "node:test";
import type { FormResponse } from "@baun/contracts";
import { toApplicantStatus, toApplicationInput, toFieldErrors, toFormValues, toFormVersion, type MyApplication } from "./mapping";

const FORM: FormResponse = {
  version: 2,
  eventTitle: "Kamp",
  fields: [
    { key: "motivasyon", label: "Neden?", type: "textarea", required: true, maxLength: 500 },
    { key: "rol", label: "Rol", type: "select", required: false, options: ["Kod", "Tasarım"] },
  ],
  faculties: [{ name: "Mühendislik", departments: ["Bilgisayar"] }, { name: "Fen", departments: ["Fizik"] }],
  allowedEmailDomains: ["baun.edu.tr"],
  requireTranscript: true,
};

const APP: MyApplication = {
  id: "a1", status: "submitted", studentNo: "2021001", faculty: "Mühendislik", department: "Bilgisayar",
  answers: { motivasyon: "Oyun yapmak." }, submittedAt: "2026-12-10T10:00:00.000Z",
  transcript: { name: "t.pdf", size: 10, status: "pending_scan" },
};

test("form: base fields come first, departments depend on faculty", () => {
  const form = toFormVersion(FORM);
  assert.equal(form.id, "2");
  assert.deepEqual(form.steps.map((s) => s.fields.map((f) => f.id)), [["studentNo", "faculty", "department"], ["motivasyon", "rol"]]);
  const department = form.steps[0]!.fields[2]!;
  assert.equal(department.dependsOn?.field, "faculty");
  assert.deepEqual(department.dependsOn?.options["Fen"], [{ value: "Fizik", label: "Fizik" }]);
  assert.equal(form.transcript.required, true);
});

test("values round-trip to the API input; unknown keys and empty answers are dropped", () => {
  const values = toFormValues(APP);
  assert.equal(values["studentNo"], "2021001");
  const input = toApplicationInput({ ...values, rol: "", eski: "x" }, ["motivasyon", "rol"], true);
  assert.deepEqual(input, { studentNo: "2021001", faculty: "Mühendislik", department: "Bilgisayar", answers: { motivasyon: "Oyun yapmak." }, submit: true });
});

test("server validation paths map to field ids", () => {
  assert.deepEqual(
    toFieldErrors([{ path: "answers.motivasyon", message: "Zorunlu alan" }, { path: ["studentNo"], message: "Geçersiz" }]),
    { motivasyon: "Zorunlu alan", studentNo: "Geçersiz" },
  );
  assert.deepEqual(toFieldErrors(undefined), {});
});

test("status: pending scan, review and decisions", () => {
  assert.equal(toApplicantStatus(null).stage, "draft");
  assert.equal(toApplicantStatus(APP).stage, "scanning");
  assert.equal(toApplicantStatus({ ...APP, transcript: null }).stage, "in_review");
  assert.equal(toApplicantStatus({ ...APP, transcript: { ...APP.transcript!, status: "infected" } }).transcript, "rejected");
  assert.deepEqual(toApplicantStatus({ ...APP, status: "waitlisted" }).decision, { kind: "waitlist" });
  assert.deepEqual(toApplicantStatus({ ...APP, status: "confirmed" }).decision, { kind: "primary", confirmed: true });
  assert.deepEqual(toApplicantStatus({ ...APP, status: "declined" }).decision, { kind: "declined" });
});
