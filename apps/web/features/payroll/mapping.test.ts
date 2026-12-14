import assert from "node:assert/strict";
import test from "node:test";
import { formatDuration, formatMoney, PayrollResponse, toPayrollData } from "./mapping";

test("money and duration are formatted in Turkish locale from integer kuruş/minutes", () => {
  assert.equal(formatMoney(1234567), "₺12.345,67");
  assert.equal(formatMoney(-20000), "-₺200,00");
  assert.equal(formatMoney(0), "₺0,00");
  assert.equal(formatDuration(90), "1 sa 30 dk");
  assert.equal(formatDuration(120), "2 sa");
  assert.equal(formatDuration(-30), "-30 dk");
  assert.equal(formatDuration(0), "0 dk");
});

test("ledger rows keep rate and duration apart; newest first; payments have neither", () => {
  const data = toPayrollData(PayrollResponse.parse({
    summary: { userId: "u", name: "Eğitmen", accruedMinor: 30000, paidMinor: 10000, balanceMinor: 20000 },
    entries: [
      { id: "1", kind: "accrual", training: "Unity", minutes: 90, rateMinor: 15000, amountMinor: 22500, reason: null, createdAt: "2026-12-10T10:00:00.000Z" },
      { id: "2", kind: "correction", training: "Unity", minutes: 30, rateMinor: 15000, amountMinor: 7500, reason: "Süre eksik girilmiş", createdAt: "2026-12-11T10:00:00.000Z" },
      { id: "3", kind: "payment", training: null, minutes: 0, rateMinor: null, amountMinor: -10000, reason: null, createdAt: "2026-12-12T10:00:00.000Z" },
    ],
  }));
  assert.deepEqual([data.accrued, data.paid, data.balance], ["₺300,00", "₺100,00", "₺200,00"]);
  assert.deepEqual(data.rows.map((r) => [r.id, r.kindLabel, r.title, r.duration, r.rate, r.amount, r.note]), [
    ["3", "Ödeme", "Ödeme", null, null, "-₺100,00", null],
    ["2", "Düzeltme", "Unity", "30 dk", "₺150,00 / saat", "₺75,00", "Süre eksik girilmiş"],
    ["1", "Onaylı süre", "Unity", "1 sa 30 dk", "₺150,00 / saat", "₺225,00", null],
  ]);
});
