import { GameView } from "@/features/archive";
import { loadGame } from "@/features/archive/data";
import { PublicShell } from "@/features/site";
import { StateMessage } from "@/ui";

export const metadata = { title: "Oyun" };

export default async function Page(props: PageProps<"/oyunlar/[gameSlug]">) {
  const { gameSlug } = await props.params;
  const r = await loadGame(gameSlug);
  return (
    <PublicShell nav={[{ href: "/arsiv", text: "Arşiv" }]}>
      {r.status !== "ready" ? <StateMessage kind="error" title="Bu bölüm şu anda yüklenemedi.">Tekrar dene.</StateMessage>
        : r.data === null ? <StateMessage kind="empty" title="Oyun bulunamadı." />
        : <GameView game={r.data} />}
    </PublicShell>
  );
}
