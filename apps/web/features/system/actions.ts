"use server";

import type { SetActiveResult } from "./types";

/** SÖZLEŞME BEKLİYOR. Başarı döndürmez. Gerçekte sunucu yetkiyi (system_admin) ve denetim kaydını yazar. */
export async function setUserActive(_userId: string, _active: boolean): Promise<SetActiveResult> { return { ok: false, kind: "error" }; }
