"use server";

import type { JoinOutcome } from "./types";

/**
 * SÖZLEŞME BEKLİYOR (B-6/B-11). Gerçek uygulamada burada oturum çerezi ile `/api/v1` yoklama endpoint'i
 * çağrılır ve sunucunun kararı (başarı/mükerrer/süresi dolmuş/yanlış oturum) döndürülür.
 * Bağlanana kadar HİÇBİR ZAMAN başarı döndürmez: kullanıcı "kayıt alınmadı" görür (sahte başarı yok).
 */
export async function joinAttendance(_rawValue: string): Promise<JoinOutcome> {
  return { kind: "unavailable" };
}
