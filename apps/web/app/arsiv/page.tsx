import { ArchiveList } from "@/features/archive";
import { loadArchive } from "@/features/archive/data";
import { PageHeader } from "@/features/event-shell";
import { PublicShell } from "@/features/site";
import { StateMessage } from "@/ui";

export const metadata = { title: "Arşiv" };

export default async function Page() {
  const r = await loadArchive();
  return (
    <PublicShell nav={[{ href: "/arsiv", text: "Arşiv", current: true }]}>
      <PageHeader title="Arşiv" description="Geçmiş etkinlikler salt okunurdur. Bu etkinlikler arşivlendiği için değişiklik yapılamaz." />
      {r.status === "ready" ? <ArchiveList events={r.data} /> : (
        <StateMessage kind="error" title="Bu bölüm şu anda yüklenemedi.">Diğer alanları kullanmaya devam edebilirsin. Tekrar dene.</StateMessage>
      )}
    </PublicShell>
  );
}
