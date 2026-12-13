import { redirect } from "next/navigation";
import { SignOutButton } from "@/features/auth/SignOutButton";
import { DemoBanner } from "@/features/demo/DemoBanner";
import { LobbyUnavailable, LobbyView } from "@/features/lobby";
import { loadLobby } from "@/features/lobby/data";
import { hasApi } from "@/lib/demo-mode";

export const metadata = { title: "Lobi" };

export default async function Page() {
  const result = await loadLobby();
  if (result.status === "signed-out") redirect("/giris");
  return (
    <>
      <DemoBanner />
      {hasApi() && result.status === "ready" && <SignOutButton />}
      {result.status === "ready" ? <LobbyView events={result.events} /> : <LobbyUnavailable />}
    </>
  );
}
