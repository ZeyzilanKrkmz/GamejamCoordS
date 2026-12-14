import { PageHeader } from "@/features/event-shell";
import { PublicShell } from "@/features/site";
import { StateMessage } from "@/ui";
import { DemoAreaView } from "@/features/demo/DemoAreaView";
import { DEMO_PUBLIC_EVENTS } from "@/features/demo/public";
import { isDemoMode } from "@/lib/demo-mode";

export const metadata = { title: "Etkinlikler" };

/** Public etkinlik vitrini: kapsam kararı bekliyor (ui-profile B-16). Şimdilik dürüst "hazır değil" durumu. */
export default function Page() {
  return (
    <PublicShell nav={[{ href: "/arsiv", text: "Arşiv" }]}>
      <PageHeader title="Etkinlikler" />
      {isDemoMode() ? <DemoAreaView page={DEMO_PUBLIC_EVENTS} /> : (
        <StateMessage kind="empty" title="Açık etkinlik listesi henüz hazır değil.">Geçmiş etkinlikleri Arşiv bölümünden inceleyebilirsin.</StateMessage>
      )}
    </PublicShell>
  );
}
