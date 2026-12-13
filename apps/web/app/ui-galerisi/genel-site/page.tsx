import { notFound } from "next/navigation";
import { ArchiveList, CertificateView, GameView } from "@/features/archive";
import { PageHeader } from "@/features/event-shell";
import { PublicShell } from "@/features/site";
import { AuditLog, ServiceStatus } from "@/features/system";
import { UsersPreview } from "./UsersPreview";

type SP = { gorunum?: string; sertifika?: string; denetim?: string; oyun?: string };

/** YALNIZ önizleme (sahte veri).
 *  ?gorunum=arsiv | oyun (&oyun=var|yok) | sertifika (&sertifika=gecerli|iptal|yok) | kullanicilar | denetim (&denetim=dolu|bos|filtre) | servis */
export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const v = sp.gorunum ?? "arsiv";
  return (
    <PublicShell label="BAÜN Game Jam (önizleme)" nav={[{ href: "/ui-galerisi/genel-site?gorunum=arsiv", text: "Arşiv", current: v === "arsiv" }]}>
      {v === "arsiv" && <>
        <PageHeader title="Arşiv" description="Geçmiş etkinlikler salt okunurdur. Bu etkinlikler arşivlendiği için değişiklik yapılamaz." />
        <ArchiveList events={[
          { slug: "2025", name: "BAÜN Game Jam", year: 2025, themeName: "Sınırların Ötesi", frozen: { themeVersion: "v3", rulesVersion: "v2", archivedAt: "2026-01-20T09:00:00Z" }, gameCount: 12,
            results: [{ rank: 1, gameTitle: "Tersine Dünya", teamName: "Piksel Avcıları", gameSlug: "tersine-dunya" }, { rank: 2, gameTitle: "Zıpla", teamName: "Gece Ekibi" }] },
        ]} />
      </>}
      {v === "oyun" && <GameView game={{ slug: "tersine-dunya", title: "Tersine Dünya", teamName: "Piksel Avcıları", eventName: "BAÜN Game Jam 2025", description: "Yerçekimi tersine döndü.", embedUrl: sp.oyun === "yok" ? undefined : "about:blank" }} />}
      {v === "sertifika" && <CertificateView result={sp.sertifika === "iptal" ? { state: "revoked", eventName: "BAÜN Game Jam 2025", revokedAt: "2026-02-01T09:00:00Z" } : sp.sertifika === "yok" ? { state: "not_found" } : { state: "valid", holderName: "Elif Kaya", eventName: "BAÜN Game Jam 2025", kind: "Katılım", issuedAt: "2026-01-25T09:00:00Z" }} />}
      {v === "kullanicilar" && <UsersPreview />}
      {v === "denetim" && <AuditLog filters={sp.denetim === "filtre" ? { kisi: "yok-boyle-biri" } : {}} data={sp.denetim === "bos" || sp.denetim === "filtre" ? { entries: [], total: 0, page: 1, pageCount: 1 } : {
        total: 42, page: 1, pageCount: 3,
        entries: [{ id: "e1", at: "2026-12-08T08:00:00Z", actor: "Zeynep A.", eventName: "BAÜN Game Jam 2026", action: "Rol atandı", resource: "kullanıcı/u1", correlationId: "c0ffee-1234" }],
      }} />}
      {v === "servis" && <ServiceStatus items={[
        { id: "api", name: "API", health: "up", checkedAt: "2026-12-08T08:00:00Z" },
        { id: "mail", name: "E-posta kuyruğu", health: "degraded", checkedAt: "2026-12-08T08:00:00Z", note: "gecikme var" },
        { id: "scan", name: "Dosya tarama", health: "down", checkedAt: "2026-12-08T08:00:00Z" },
      ]} />}
    </PublicShell>
  );
}
