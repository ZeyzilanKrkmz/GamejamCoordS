import assert from "node:assert/strict";
import { test } from "node:test";
import { AREA_CATALOG } from "../event-shell/nav-catalog";
import type { RoleKey } from "../event-shell/types";
import { demoArea } from "./areas";
import { DEMO_EVENTS } from "./events";

/** Kendi sayfası (ve kendi demo verisi) olan sekmeler; kalan her sekme `demoArea` içeriği göstermeli. */
const DEDICATED: Record<RoleKey, string[]> = {
  applicant: ["basvurum", "durum"],
  participant: ["genel", "gorev-gunlugu", "egitim", "yoklama", "takim", "teslim"],
  instructor: ["yoklama", "hakedis"],
  assistant_instructor: ["yoklama", "hakedis"],
  jury: ["atamalarim", "puanlama"],
  organizer: ["basvurular", "yoklama", "operasyon", "ayarlar"],
  system_admin: ["basvurular", "yoklama", "operasyon", "ayarlar"],
};

test("every tab of every role has demo content", () => {
  const missing = Object.entries(AREA_CATALOG).flatMap(([role, areas]) =>
    areas
      .filter((a) => !DEDICATED[role as RoleKey].includes(a.segment) && !demoArea(role as RoleKey, a.segment)?.blocks.length)
      .map((a) => `${role}/${a.segment}`));
  assert.deepEqual(missing, []);
});

test("every event role is reachable from some demo event", () => {
  const reachable = new Set(DEMO_EVENTS.flatMap((e) => e.roles));
  const expected: RoleKey[] = ["applicant", "participant", "instructor", "assistant_instructor", "jury", "organizer"];
  assert.deepEqual(expected.filter((r) => !reachable.has(r)), []);
});
