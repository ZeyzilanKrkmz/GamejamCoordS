import { unavailable } from "@/lib/result";
import type { Result } from "@/lib/result";
import type { AuditFilters, AuditPage, ServiceStatusItem, SystemUser } from "./types";

/** SÖZLEŞME BEKLİYOR. Bilerek veri uydurmaz. */
export async function loadUsers(): Promise<Result<SystemUser[]>> { return unavailable(); }
export async function loadAudit(_f: AuditFilters, _page: number): Promise<Result<AuditPage>> { return unavailable(); }
export async function loadServices(): Promise<Result<ServiceStatusItem[]>> { return unavailable(); }
