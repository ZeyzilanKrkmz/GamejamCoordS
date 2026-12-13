import type { EventWorkspaceContext, RoleKey } from "./types";

export type WorkspaceResult =
  | { status: "ok"; context: EventWorkspaceContext }
  /** İstenen rol bu etkinlikte geçersiz: sunucunun belirlediği ilk geçerli role yönlendirilir (01 §2). */
  | { status: "role-fallback"; role: RoleKey }
  | { status: "no-access" }
  | { status: "unavailable" };

/**
 * SÖZLEŞME BEKLİYOR (ui-profile B-6): Gerçek event-role özet endpoint'i ve typed API client yok.
 * Bu fonksiyon bilerek veri UYDURMAZ. Bağlama kadar "unavailable" döner; sunucu tarafı
 * (RoleGuard + Policy) doğrulaması gelince burada /api/v1 çağrılacak. `rol` yalnız ipucudur, yetki değildir.
 */
export async function loadWorkspace(_eventSlug: string, _roleHint: string | undefined): Promise<WorkspaceResult> {
  return { status: "unavailable" };
}
