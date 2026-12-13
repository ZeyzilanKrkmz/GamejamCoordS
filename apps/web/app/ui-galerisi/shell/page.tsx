import { notFound } from "next/navigation";
import { PageHeader } from "@/features/event-shell";
import { PreviewShell } from "../PreviewShell";
import { Button } from "@/ui";
import { FIXTURE_CONTEXT } from "../fixtures";

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <PreviewShell
      context={FIXTURE_CONTEXT}
      quickActionSlot={<Button variant="primary" disabled>Katılım kaydı kapalı</Button>}
    >
      <PageHeader title="Genel Bakış" description="Etkinlik çalışma alanının bileşen ve yerleşim önizlemesi." />
    </PreviewShell>
  );
}
