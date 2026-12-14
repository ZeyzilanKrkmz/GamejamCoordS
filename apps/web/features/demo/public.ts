import type { ArchivedEvent, CertificateResult, GamePageData } from "@/features/archive/types";
import type { AuditPage, ServiceStatusItem, SystemUser } from "@/features/system/types";
import type { DemoPage } from "./areas";

/** YALNIZ demo modu: arşiv, sistem ve genel site sayfalarının örnek verisi. */
export const DEMO_ARCHIVE: ArchivedEvent[] = [
  { slug: "baun-jam-2025", name: "BAÜN Game Jam", year: 2025, themeName: "Işık ve Gölge",
    frozen: { themeVersion: "v2", rulesVersion: "v3", archivedAt: "2025-12-28T15:00:00Z" }, gameCount: 3,
    results: [
      { rank: 1, gameTitle: "Işık Kaçağı", teamName: "Kuzey Ekibi", gameSlug: "isik-kacagi" },
      { rank: 2, gameTitle: "Kablo Kâbusu", teamName: "Bit Ustaları", gameSlug: "kablo-kabusu" },
      { rank: 3, gameTitle: "Sessiz Orman", teamName: "Yeşil Piksel", gameSlug: "sessiz-orman" },
    ] },
];

const GAMES: Record<string, string> = {
  "isik-kacagi": "Gölgelerde saklanarak çıkışa ulaşmaya çalıştığın bir bulmaca oyunu.",
  "kablo-kabusu": "Sunucu odasındaki kabloları süre bitmeden doğru bağla.",
  "sessiz-orman": "Ses çıkarmadan ormanı geçtiğin kısa bir keşif oyunu.",
};

export function demoGame(slug: string): GamePageData | null {
  const event = DEMO_ARCHIVE.find((e) => e.results?.some((r) => r.gameSlug === slug));
  const result = event?.results?.find((r) => r.gameSlug === slug);
  if (!event || !result) return null;
  return { slug, title: result.gameTitle, teamName: result.teamName, eventName: `${event.name} ${event.year}`, description: GAMES[slug], embedUrl: "/demo/ornek-oyun.html" };
}

export function demoCertificate(code: string): CertificateResult {
  if (code === "DEMO-2025") return { state: "valid", holderName: "Deniz Arslan", eventName: "BAÜN Game Jam 2025", kind: "Katılım sertifikası", issuedAt: "2025-12-29T09:00:00Z" };
  if (code === "DEMO-IPTAL") return { state: "revoked", eventName: "BAÜN Game Jam 2025", revokedAt: "2026-01-05T09:00:00Z" };
  return { state: "not_found" };
}

export const DEMO_USERS: SystemUser[] = [
  { id: "u1", name: "Deniz Arslan", email: "deniz.arslan@example.test", active: true, lastSeenAt: "2026-12-14T18:20:00Z" },
  { id: "u2", name: "Elif Kaya", email: "elif.kaya@example.test", active: true, lastSeenAt: "2026-12-14T12:05:00Z" },
  { id: "u3", name: "Mert Aydın", email: "mert.aydin@example.test", active: true, lastSeenAt: "2026-12-13T09:40:00Z" },
  { id: "u4", name: "Gizem Polat", email: "gizem.polat@example.test", active: false },
];

export const DEMO_AUDIT: AuditPage = {
  total: 3, page: 1, pageCount: 1,
  entries: [
    { id: "l1", at: "2026-12-14T14:00:00Z", actor: "Deniz Arslan", eventName: "BAÜN Kamp Seçimi", action: "Başvuru puanlandı", resource: "Başvuru", correlationId: "demo-7f21" },
    { id: "l2", at: "2026-12-13T09:12:00Z", actor: "Mert Aydın", eventName: "BAÜN Kamp Haftası", action: "Yoklama elle düzeltildi", resource: "Yoklama", correlationId: "demo-5c88" },
    { id: "l3", at: "2026-12-12T16:30:00Z", actor: "Deniz Arslan", eventName: "BAÜN Game Jam", action: "Tema yayımlandı", resource: "Tema", correlationId: "demo-1a04" },
  ],
};

export const DEMO_SERVICES: ServiceStatusItem[] = [
  { id: "api", name: "API", health: "up", checkedAt: "2026-12-14T21:00:00Z" },
  { id: "db", name: "Veritabanı", health: "up", checkedAt: "2026-12-14T21:00:00Z" },
  { id: "mail", name: "E-posta kuyruğu", health: "degraded", checkedAt: "2026-12-14T21:00:00Z", note: "Gönderim birkaç dakika gecikebilir" },
];

/** Davet ekranı tanıtımda açılabilsin diye biçimi geçerli, hiçbir kayda bağlı olmayan belirteç (43 karakter). */
export const DEMO_INVITATION_TOKEN = "demo-davet-onizleme".padEnd(43, "0");

export const DEMO_PUBLIC_EVENTS: DemoPage = {
  description: "Açık ve yaklaşan etkinlikler.",
  blocks: [
    { kind: "list", title: "Etkinlikler", items: [
      { title: "BAÜN Game Jam 2026", meta: "13-20 Aralık 2026 · Mühendislik Fakültesi", body: "Temaya uygun bir oyunu takımınla bir haftada geliştir.", badge: { text: "Sürüyor", tone: "success" } },
      { title: "BAÜN Eğitim Kampı 2027", meta: "Başvurular 20 Aralık 2026'ya kadar", body: "Unity, oyun tasarımı, piksel sanatı ve ses eğitimleri.", badge: { text: "Başvuru açık", tone: "info" } },
    ] },
    { kind: "list", title: "Kaynaklar", items: [
      { title: "Etkinlik kuralları", meta: "Katılım, takım ve teslim kuralları", href: "/demo/etkinlik-kurallari.md", download: true },
      { title: "Geçmiş etkinlikler", meta: "Arşiv ve yayımlanan oyunlar", href: "/arsiv" },
      { title: "Örnek sertifika doğrulama", meta: "Kod: DEMO-2025", href: "/sertifika/DEMO-2025" },
      { title: "Örnek katılım onayı", meta: "Kabul e-postasındaki bağlantının açtığı ekran", href: `/aktivasyon/${DEMO_INVITATION_TOKEN}` },
    ] },
  ],
};
