import type { EventWorkspaceContext, RoleKey } from "./types";

export interface AreaDef { segment: string; label: string }

const ORGANIZER: AreaDef[] = [
  { segment: "genel", label: "Genel Bakış" }, { segment: "basvurular", label: "Başvuru Yönetimi" },
  { segment: "kamp", label: "Eğitim Programı" }, { segment: "yoklama", label: "Katılım Kayıtları" },
  { segment: "takimlar", label: "Takımlar" }, { segment: "jam", label: "Jam" },
  { segment: "teslimler", label: "Teslimler" }, { segment: "juri", label: "Jüri" },
  { segment: "medya", label: "Medya Yönetimi" }, { segment: "operasyon", label: "Operasyon Merkezi" },
  { segment: "ayarlar", label: "Etkinlik Ayarları" },
];
const INSTRUCTOR: AreaDef[] = [
  { segment: "genel", label: "Genel Bakış" }, { segment: "program", label: "Akademik Program" },
  { segment: "materyaller", label: "Eğitim Materyalleri" }, { segment: "soru-cevap", label: "Soru ve Yanıt" },
  { segment: "yoklama", label: "Katılım Kayıtları" }, { segment: "hakedis", label: "Hakediş Yönetimi" },
];

/**
 * Statik alan kataloğu (01 §7, 06 §8): rota, etiket ve SIRA burada. Segment adları GEÇİCİDİR
 * (ui-profile §11-2): rota ağacı backend/ürünle kesinleşene kadar öneridir.
 * Sistem yöneticisi etkinlik rolünde organizatör sekmelerini yetki kadar görür; /sistem ayrıdır.
 */
export const AREA_CATALOG: Record<RoleKey, AreaDef[]> = {
  applicant: [
    { segment: "genel", label: "Genel Bakış" }, { segment: "basvurum", label: "Başvuru Dosyam" },
    { segment: "durum", label: "Değerlendirme Durumu" }, { segment: "duyurular", label: "Kurumsal Duyurular" },
  ],
  participant: [
    { segment: "genel", label: "Genel Bakış" }, { segment: "gorev-gunlugu", label: "Çalışma Günlüğü" },
    { segment: "egitim", label: "Eğitim Programı" }, { segment: "yoklama", label: "Katılım" },
    { segment: "takim", label: "Takım Alanı" }, { segment: "teslim", label: "Proje Teslimi" },
    { segment: "destek", label: "Teknik Destek" },
  ],
  instructor: INSTRUCTOR,
  assistant_instructor: INSTRUCTOR,
  jury: [
    { segment: "genel", label: "Genel Bakış" }, { segment: "atamalarim", label: "Değerlendirme Atamalarım" },
    { segment: "puanlama", label: "Akademik Değerlendirme" }, { segment: "kurallar", label: "Değerlendirme İlkeleri" },
    { segment: "sonuclar", label: "Değerlendirme Sonuçları" },
  ],
  organizer: ORGANIZER,
  system_admin: ORGANIZER,
};

export interface TabDef extends AreaDef { href: string; count?: number }

export function areaHref(slug: string, segment: string, role: RoleKey): string {
  return `/panel/${encodeURIComponent(slug)}/${segment}?rol=${encodeURIComponent(role)}`;
}

/** Katalog ∩ sunucu yetenekleri. Rol adından körlemesine sekme üretilmez. */
export function buildTabs(context: EventWorkspaceContext, hrefFor?: (segment: string, role: RoleKey) => string): TabDef[] {
  const allowed = new Set(context.allowedAreas);
  return AREA_CATALOG[context.activeRole]
    .filter((a) => allowed.has(a.segment))
    .map((a) => ({ ...a, href: hrefFor ? hrefFor(a.segment, context.activeRole) : areaHref(context.event.slug, a.segment, context.activeRole), count: context.tabCounts?.[a.segment] }));
}

/** Bağlam değişimi (01 §6): alan yeni rolün kataloğunda varsa korunur, yoksa Genel. Nihai karar sunucuda. */
export function targetAreaFor(role: RoleKey, currentSegment: string | null): { segment: string; fellBack: boolean } {
  const exists = currentSegment && AREA_CATALOG[role].some((a) => a.segment === currentSegment);
  return exists ? { segment: currentSegment!, fellBack: false } : { segment: "genel", fellBack: currentSegment !== null && currentSegment !== "genel" };
}
