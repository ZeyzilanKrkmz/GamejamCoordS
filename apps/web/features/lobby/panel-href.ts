import type { RoleKey } from "@/features/event-shell/types";

/**
 * Etkinlik çalışma alanı bağlantısı. `preview` yalnız geliştirme önizlemesinde (/ui-galerisi) true'dur:
 * orada gerçek /panel rotaları backend olmadığı için bağlam hatası gösterir, bu yüzden önizleme sayfalarına gidilir.
 */
export function panelHref(slug: string, role: RoleKey, preview = false): string {
  if (preview) return role === "participant" ? "/ui-galerisi/genel" : `/ui-galerisi/bolum?alan=genel&rol=${encodeURIComponent(role)}`;
  return `/panel/${encodeURIComponent(slug)}/genel?rol=${encodeURIComponent(role)}`;
}
