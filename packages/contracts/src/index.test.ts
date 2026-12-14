import test from "node:test";
import assert from "node:assert/strict";
import { CreateEventInput, EventRole } from "./index";

test("slug kuralı", () => {
  assert.ok(CreateEventInput.safeParse({ slug: "baun-jam-2026", title: "BAÜN Jam", year: 2026 }).success);
  assert.ok(!CreateEventInput.safeParse({ slug: "Bad Slug", title: "x".repeat(5), year: 2026 }).success);
});
test("sistem yöneticisi etkinlik rolü değildir", () => {
  assert.ok(!EventRole.safeParse("system_admin").success);
});

import { emailDomainAllowed, validateApplication, type CreateFormInput } from "./index";
const form: CreateFormInput = {
  fields: [{ key: "motivasyon", label: "Neden?", type: "textarea", required: true, maxLength: 20 }, { key: "rol", label: "Rol", type: "select", required: false, options: ["Kod", "Tasarım"] }],
  faculties: [{ name: "Mühendislik", departments: ["Bilgisayar"] }], allowedEmailDomains: ["baun.edu.tr"],
};
const base = { studentNo: "2021001", faculty: "Mühendislik", department: "Bilgisayar", answers: {}, submit: false };
test("e-posta alan adı: alt alan adı serbest, benzer ad değil", () => {
  assert.ok(emailDomainAllowed("a@ogr.baun.edu.tr", form.allowedEmailDomains));
  assert.ok(!emailDomainAllowed("a@evilbaun.edu.tr", form.allowedEmailDomains));
  assert.ok(!emailDomainAllowed("a@baun.edu.tr.evil.com", form.allowedEmailDomains));
});
test("taslakta zorunluluk yok, gönderimde var", () => {
  assert.equal(validateApplication(form, base).length, 0);
  assert.deepEqual(validateApplication(form, { ...base, submit: true }).map((i) => i.path), ["answers.motivasyon"]);
});
test("bölüm fakülteye ait olmalı; bilinmeyen alan ve seçenek reddedilir", () => {
  const paths = validateApplication(form, { ...base, department: "Hukuk", answers: { x: "1", rol: "Müzik", motivasyon: "a".repeat(21) } }).map((i) => i.path).sort();
  assert.deepEqual(paths, ["answers.motivasyon", "answers.rol", "answers.x", "department"]);
});

import { ScoringCriteriaInput, weightedScore } from "./index";
const CRITERIA = [{ key: "motivasyon", label: "Motivasyon", weight: 60, min: 1, max: 5 }, { key: "teknik", label: "Teknik", weight: 40, min: 0, max: 10 }];
test("kriterler: ağırlık toplamı 100, anahtar benzersiz, min < max", () => {
  assert.ok(ScoringCriteriaInput.safeParse({ criteria: CRITERIA }).success);
  assert.ok(!ScoringCriteriaInput.safeParse({ criteria: [CRITERIA[0]] }).success);
  assert.ok(!ScoringCriteriaInput.safeParse({ criteria: [CRITERIA[0], { ...CRITERIA[1], key: "motivasyon" }] }).success);
  assert.ok(!ScoringCriteriaInput.safeParse({ criteria: [{ ...CRITERIA[0], weight: 100, min: 5 }] }).success);
});
test("ağırlıklı puan 0-100; eksik, fazla veya aralık dışı puan null", () => {
  assert.equal(weightedScore(CRITERIA, { motivasyon: 5, teknik: 10 }), 100);
  assert.equal(weightedScore(CRITERIA, { motivasyon: 1, teknik: 0 }), 0);
  assert.equal(weightedScore(CRITERIA, { motivasyon: 3, teknik: 5 }), 50);
  assert.equal(weightedScore(CRITERIA, { motivasyon: 3 }), null);
  assert.equal(weightedScore(CRITERIA, { motivasyon: 6, teknik: 5 }), null);
  assert.equal(weightedScore(CRITERIA, { motivasyon: 3, teknik: 5, x: 1 }), null);
});
