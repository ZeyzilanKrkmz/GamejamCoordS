import { LobbyUnavailable, LobbyView } from "@/features/lobby";
import { loadLobby } from "@/features/lobby/data";

export const metadata = { title: "Lobi" };

export default async function Page() {
  const result = await loadLobby();
  return result.status === "ready" ? <LobbyView events={result.events} /> : <LobbyUnavailable />;
}
