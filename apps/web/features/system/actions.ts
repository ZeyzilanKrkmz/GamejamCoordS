"use server";

import { isOfflineDemo } from "@/lib/demo-mode";
import type { SetActiveResult } from "./types";

/** SÖZLEŞME BEKLİYOR. Başarı döndürmez. Gerçekte sunucu yetkiyi (system_admin) ve denetim kaydını yazar. */
export async function setUserActive(_userId: string, _active: boolean): Promise<SetActiveResult> {
  return isOfflineDemo() ? { ok: true } : { ok: false, kind: "error" };
}
