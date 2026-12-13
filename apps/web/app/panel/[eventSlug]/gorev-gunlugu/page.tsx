import { CompanionMood } from "@/features/companion";
import { PageHeader, WorkspaceFrame } from "@/features/event-shell";
import { TaskJournalView } from "@/features/task-journal";
import type { JournalScope, JournalView } from "@/features/task-journal";
import { loadTaskJournal } from "@/features/task-journal/data";
import { StateMessage } from "@/ui";

export const metadata = { title: "Görev Günlüğü" };

const VIEWS: JournalView[] = ["bugun", "gunluk", "katki"];
const SCOPES: JournalScope[] = ["ben", "takim"];

export default function Page(props: PageProps<"/panel/[eventSlug]/gorev-gunlugu">) {
  return (
    <WorkspaceFrame params={props.params} searchParams={props.searchParams} area="gorev-gunlugu">
      {async (context) => {
        const sp = await props.searchParams;
        const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
        // Serbest metin kabul edilmez; yalnız izinli değerler.
        const view = VIEWS.find((v) => v === one(sp.gorunum)) ?? "bugun";
        const scope = SCOPES.find((s) => s === one(sp.kapsam)) ?? "ben";

        if (context.activeRole !== "participant") {
          return <PageHeader title="Görev Günlüğü" />;
        }
        const result = await loadTaskJournal(context.event.slug, scope);
        const archived = context.event.stage === "archived";
        return (
          <>
            {(archived || (result.status === "ready" && result.data.today.status === "empty")) && <CompanionMood mood="sleep" />}
            <PageHeader title="Görev Günlüğü" description="Görevlerin, devlog kayıtların ve günlük katkın tek yerde." />
            {result.status === "ready" ? (
              // devlogAction: yazma API'si bağlanınca (B-10) eklenir; sahte gönderim yok.
              <TaskJournalView eventSlug={context.event.slug} data={result.data} view={view} scope={scope} />
            ) : (
              <StateMessage kind="error" title="Görev günlüğü şu anda yüklenemedi.">
                Diğer bölümleri kullanmaya devam edebilirsin. Tekrar dene.
              </StateMessage>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
