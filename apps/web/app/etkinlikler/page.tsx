import { PageHeader } from "@/features/event-shell";
import { PublicShell } from "@/features/site";
import { StateMessage } from "@/ui";

export const metadata = { title: "Etkinlikler" };

/** Public etkinlik vitrini: kapsam kararı bekliyor (ui-profile B-16). Şimdilik dürüst "hazır değil" durumu. */
export default function Page() {
  return (
    <PublicShell nav={[{ href: "/arsiv", text: "Arşiv" }]}>
      <PageHeader title="Etkinlikler" />
      <StateMessage kind="empty" title="Açık etkinlik listesi henüz hazır değil.">Geçmiş etkinlikleri Arşiv bölümünden inceleyebilirsin.</StateMessage>
    </PublicShell>
  );
}
