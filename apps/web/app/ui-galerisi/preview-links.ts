import { AREA_CATALOG } from "@/features/event-shell/nav-catalog";
import type { RoleKey } from "@/features/event-shell/types";
import type { PanelLinks } from "@/lib/panel-links";

/** YALNIZ önizleme: sekme ve içerik bağlantılarını önizleme sayfalarına çevirir (gerçek /panel rotaları backend olmadan hata verir). */
const MAP: Partial<Record<RoleKey, Record<string, string>>> = {
  participant: {
    genel: "/ui-galerisi/genel", "gorev-gunlugu": "/ui-galerisi/gorev-gunlugu", egitim: "/ui-galerisi/teslim?gorunum=egitim",
    yoklama: "/ui-galerisi/yoklama?gorunum=katilimci", takim: "/ui-galerisi/teslim?gorunum=takim", teslim: "/ui-galerisi/teslim?gorunum=teslim",
  },
  applicant: { basvurum: "/ui-galerisi/basvuru?gorunum=form", durum: "/ui-galerisi/basvuru?gorunum=durum" },
  jury: { atamalarim: "/ui-galerisi/juri?gorunum=atamalar", puanlama: "/ui-galerisi/juri?gorunum=puan" },
  organizer: { basvurular: "/ui-galerisi/basvuru?gorunum=aday", operasyon: "/ui-galerisi/juri?gorunum=ops", yoklama: "/ui-galerisi/yoklama?gorunum=organizator" },
  instructor: { yoklama: "/ui-galerisi/yoklama?gorunum=egitmen" },
};

export function previewHref(segment: string, role: RoleKey): string {
  return MAP[role]?.[segment] ?? `/ui-galerisi/bolum?alan=${encodeURIComponent(segment)}&rol=${encodeURIComponent(role)}`;
}

export const previewPanelLinks: PanelLinks = (segment, params) => {
  const role = ((params?.rol && params.rol in AREA_CATALOG ? params.rol : "participant") as RoleKey);
  const { rol: _rol, ...rest } = params ?? {};
  const base = previewHref(segment, role);
  const extra = new URLSearchParams(rest).toString();
  return extra ? `${base}${base.includes("?") ? "&" : "?"}${extra}` : base;
};
