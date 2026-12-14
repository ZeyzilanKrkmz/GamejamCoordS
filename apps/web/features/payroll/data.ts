import { demoPayroll } from "@/features/demo/staff";
import { apiGet } from "@/lib/api";
import { hasApi, isDemoMode } from "@/lib/demo-mode";
import { unavailable, type Result } from "@/lib/result";
import { PayrollResponse, toPayrollData, type PayrollData } from "./mapping";

/** Yalnız çağıranın kendi hakedişi: kapsam sunucuda (`payroll/me`). */
export async function loadMyPayroll(eventSlug: string): Promise<Result<PayrollData>> {
  if (!hasApi()) return isDemoMode() ? { status: "ready", data: toPayrollData(demoPayroll()) } : unavailable();
  const res = await apiGet(`/events/${encodeURIComponent(eventSlug)}/payroll/me`);
  if (res.kind !== "ok") return unavailable();
  const parsed = PayrollResponse.safeParse(res.data);
  return parsed.success ? { status: "ready", data: toPayrollData(parsed.data) } : unavailable();
}
