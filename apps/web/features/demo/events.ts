import type { LobbyEvent } from "../event-shell/types";

/** YALNIZ demo modu, API yokken: örnek etkinlikler. Hiçbiri gerçek kayıt değildir. */
export const DEMO_EVENTS: LobbyEvent[] = [
  { id: "demo-1", slug: "baun-jam-2026", name: "BAÜN Game Jam", year: 2026, stage: "jam", roles: ["participant", "organizer", "jury", "instructor", "assistant_instructor"], pendingCount: 3 },
  { id: "demo-2", slug: "baun-egitim-2027", name: "BAÜN Kamp Haftası", year: 2027, stage: "camp", roles: ["participant", "instructor"], pendingCount: 1 },
  { id: "demo-3", slug: "baun-secim-2027", name: "BAÜN Kamp Seçimi", year: 2027, stage: "selection", roles: ["organizer"], pendingCount: 5 },
  { id: "demo-4", slug: "baun-kamp-2027", name: "BAÜN Eğitim Kampı", year: 2027, stage: "applications", roles: ["applicant"], pendingCount: 0 },
];
