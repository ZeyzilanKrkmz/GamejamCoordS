import type { EventWorkspaceContext, LobbyEvent } from "@/features/event-shell/types";

/** YALNIZ geliştirme önizlemesi için SAHTE veri. Ürün rotalarına bağlanmaz; gerçek sözleşme değildir. */
export const FIXTURE_EVENTS: LobbyEvent[] = [
  {
    id: "f1", slug: "game-jam-2026", name: "BAÜN Game Jam", year: 2026, stage: "jam",
    roles: ["participant"], pendingCount: 3, lastVisited: true,
    nextCriticalDate: { label: "Teslim", at: "2026-12-14T15:30:00Z" },
  },
  {
    id: "f2", slug: "kamp-2026", name: "Çok Uzun Adlı Eğitim Kampı ve Tasarım Atölyesi Etkinliği", year: 2026, stage: "camp",
    roles: ["participant", "organizer", "jury"], pendingCount: 0,
    nextCriticalDate: { label: "Sonraki oturum", at: "2026-12-10T07:00:00Z" },
    accessExpiresAt: "2026-12-20T20:59:00Z",
  },
  { id: "f3", slug: "game-jam-2027", name: "BAÜN Game Jam", year: 2027, stage: "draft", roles: ["organizer"], pendingCount: 12 },
  { id: "f4", slug: "game-jam-2025", name: "BAÜN Game Jam", year: 2025, stage: "archived", roles: ["participant"], pendingCount: 0 },
];

export const FIXTURE_CONTEXT: EventWorkspaceContext = {
  event: { id: "f1", slug: "game-jam-2026", name: "BAÜN Game Jam", year: 2026, stage: "jam" },
  activeRole: "participant",
  roles: ["participant"],
  criticalDate: { label: "Teslim", at: "2026-12-14T15:30:00Z" },
  allowedAreas: ["genel", "gorev-gunlugu", "egitim", "yoklama", "takim", "teslim", "destek"],
  tabCounts: { "gorev-gunlugu": 3, destek: 120 },
  switcherEvents: [
    { slug: "game-jam-2026", name: "BAÜN Game Jam", year: 2026, stage: "jam", roles: ["participant", "organizer"] },
    { slug: "kamp-2026", name: "Çok Uzun Adlı Eğitim Kampı ve Tasarım Atölyesi Etkinliği", year: 2026, stage: "camp", roles: ["participant", "jury"] },
    { slug: "game-jam-2025", name: "BAÜN Game Jam", year: 2025, stage: "archived", roles: ["participant"] },
  ],
};
