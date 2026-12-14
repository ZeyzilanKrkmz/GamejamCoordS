import { DEMO_AUDIT, DEMO_SERVICES, DEMO_USERS } from "@/features/demo/public";
import { isDemoMode } from "@/lib/demo-mode";
import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { AuditFilters, AuditPage, ServiceStatusItem, SystemUser } from "./types";

/** SÖZLEŞME BEKLİYOR. Demo modu dışında veri uydurmaz. */
export async function loadUsers(): Promise<Result<SystemUser[]>> {
  return isDemoMode() ? { status: "ready", data: DEMO_USERS } : unavailable();
}
export async function loadAudit(_f: AuditFilters, _page: number): Promise<Result<AuditPage>> {
  return isDemoMode() ? { status: "ready", data: DEMO_AUDIT } : unavailable();
}
export async function loadServices(): Promise<Result<ServiceStatusItem[]>> {
  return isDemoMode() ? { status: "ready", data: DEMO_SERVICES } : unavailable();
}
