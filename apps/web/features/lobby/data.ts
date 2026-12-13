import type { LobbyEvent } from "@/features/event-shell/types";

export type LobbyResult = { status: "ready"; events: LobbyEvent[] } | { status: "unavailable" };

/**
 * SÖZLEŞME BEKLİYOR (ui-profile B-7): lobi endpoint'i ve oturum çözümü yok.
 * Bilerek veri uydurmaz; bağlanana kadar "unavailable".
 */
export async function loadLobby(): Promise<LobbyResult> {
  return { status: "unavailable" };
}
