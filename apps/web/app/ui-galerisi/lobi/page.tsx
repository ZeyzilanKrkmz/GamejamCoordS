import { notFound } from "next/navigation";
import { GlobalTopBar } from "@/features/event-shell";
import { LobbyView } from "@/features/lobby";
import { FIXTURE_EVENTS } from "../fixtures";

export default async function Page({ searchParams }: { searchParams: Promise<{ bos?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { bos } = await searchParams;
  return (
    <>
      <GlobalTopBar />
      <main><LobbyView events={bos ? [] : FIXTURE_EVENTS} preview /></main>
    </>
  );
}
