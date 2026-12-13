import type { ReactNode } from "react";
import { CompanionLane, CompanionProvider } from "@/features/companion";
import { GlobalTopBar } from "@/features/event-shell";

export default function LobbyLayout({ children }: { children: ReactNode }) {
  return (
    <CompanionProvider>
      <GlobalTopBar />
      <main id="icerik" tabIndex={-1}>{children}</main>
      <CompanionLane />
    </CompanionProvider>
  );
}
