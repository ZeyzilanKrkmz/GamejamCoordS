import test from "node:test";
import assert from "node:assert/strict";
import { manualCode, parseQr, qrPayload, slotOf, verifyManual, verifyQr } from "./codes";

const SID = "11111111-1111-1111-1111-111111111111", SECRET = "ab".repeat(32);
test("geçerli QR kabul edilir; bir önceki slot tolerans, daha eskisi 'expired'", () => {
  const nowSlot = slotOf(1_000_000, 45);
  const q = (s: number) => parseQr(qrPayload(SID, SECRET, s))!;
  assert.equal(verifyQr(q(nowSlot), SECRET, nowSlot), "ok");
  assert.equal(verifyQr(q(nowSlot - 1), SECRET, nowSlot), "ok");
  assert.equal(verifyQr(q(nowSlot - 2), SECRET, nowSlot), "expired");
  assert.equal(verifyQr(q(nowSlot + 5), SECRET, nowSlot), "expired"); // gelecekteki slot da kabul edilmez
});
test("sahte imza / başka sır 'invalid'", () => {
  const nowSlot = 100;
  const p = parseQr(qrPayload(SID, SECRET, nowSlot))!;
  assert.equal(verifyQr({ ...p, mac: "A".repeat(16) }, SECRET, nowSlot), "invalid");
  assert.equal(verifyQr(p, "cd".repeat(32), nowSlot), "invalid");
});
test("QR biçimi sıkı ayrıştırılır", () => {
  assert.equal(parseQr("baun-att.x.1.y"), null);
  assert.equal(parseQr("javascript:alert(1)"), null);
});
test("6 haneli kod: slot ile döner, eski slot reddedilir", () => {
  const c = manualCode(SID, SECRET, 50);
  assert.match(c, /^\d{6}$/);
  assert.ok(verifyManual(c, SID, SECRET, 50));
  assert.ok(verifyManual(c, SID, SECRET, 51));
  assert.ok(!verifyManual(c, SID, SECRET, 52));
  assert.ok(!verifyManual(c, "22222222-2222-2222-2222-222222222222", SECRET, 50));
});
