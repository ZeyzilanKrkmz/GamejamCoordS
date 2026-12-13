/**
 * Panel içi bağlantı üretici. Varsayılan (canlı) üretici gerçek /panel rotalarını verir.
 * Önizleme sayfaları (backend yok) kendi üreticisini verir; bileşenler hangisinin kullanıldığını bilmez.
 * Yetki kararı değildir: `rol` yalnız ipucudur, sunucu doğrular.
 */
export type PanelLinks = (segment: string, params?: Record<string, string>) => string;

export function livePanelLinks(eventSlug: string): PanelLinks {
  return (segment, params) => {
    const q = params && Object.keys(params).length ? `?${new URLSearchParams(params).toString()}` : "";
    return `/panel/${encodeURIComponent(eventSlug)}/${segment}${q}`;
  };
}
