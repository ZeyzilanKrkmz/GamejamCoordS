import { z } from "zod";

/** `GET payroll/me` yanıtı ile görünüm arasındaki tek çeviri noktası. Tutarlar sunucudan, tamsayı kuruş. */
export const PayrollResponse = z.object({
  summary: z.object({ userId: z.string(), name: z.string(), accruedMinor: z.number(), paidMinor: z.number(), balanceMinor: z.number() }),
  entries: z.array(z.object({
    id: z.string(), kind: z.enum(["accrual", "correction", "payment"]), training: z.string().nullable(),
    minutes: z.number(), rateMinor: z.number().nullable(), amountMinor: z.number(), reason: z.string().nullable(), createdAt: z.string(),
  })),
});
export type PayrollResponse = z.infer<typeof PayrollResponse>;

export interface PayrollRow {
  id: string;
  at: string;
  kindLabel: string;
  title: string;
  duration: string | null;
  rate: string | null;
  amount: string;
  note: string | null;
}
export interface PayrollData { accrued: string; paid: string; balance: string; rows: PayrollRow[] }

const money = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });
export const formatMoney = (minor: number): string => money.format(minor / 100);

export function formatDuration(minutes: number): string {
  const sign = minutes < 0 ? "-" : "";
  const h = Math.floor(Math.abs(minutes) / 60), m = Math.abs(minutes) % 60;
  if (h === 0) return `${sign}${m} dk`;
  return m === 0 ? `${sign}${h} sa` : `${sign}${h} sa ${m} dk`;
}

const KIND = { accrual: "Onaylı süre", correction: "Düzeltme", payment: "Ödeme" } as const;

export function toPayrollData({ summary, entries }: PayrollResponse): PayrollData {
  return {
    accrued: formatMoney(summary.accruedMinor),
    paid: formatMoney(summary.paidMinor),
    balance: formatMoney(summary.balanceMinor),
    rows: [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((e) => ({
      id: e.id,
      at: e.createdAt,
      kindLabel: KIND[e.kind],
      title: e.training ?? KIND[e.kind],
      duration: e.kind === "payment" ? null : formatDuration(e.minutes),
      rate: e.rateMinor === null ? null : `${formatMoney(e.rateMinor)} / saat`,
      amount: formatMoney(e.amountMinor),
      note: e.reason,
    })),
  };
}
