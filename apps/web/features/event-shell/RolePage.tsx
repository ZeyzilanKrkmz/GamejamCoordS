import type { ReactNode } from "react";
import { StateMessage } from "@/ui";
import type { Result } from "@/lib/result";
import { PageHeader } from "./PageHeader";
import { WorkspaceFrame } from "./WorkspaceFrame";
import type { EventWorkspaceContext, RoleKey } from "./types";

interface Props<T> {
  params: Promise<{ eventSlug: string }>;
  searchParams: Promise<{ rol?: string | string[] }>;
  /** Rota segmenti (rol yönlendirmesi için). */
  area: string;
  title: string;
  description?: string;
  /** Bu içeriğin tasarlandığı roller. Diğer rollerde yalnız başlık (görünüm düzeni; GÜVENLİK DEĞİL — API yine Policy uygular). */
  roles: RoleKey[];
  load: (eventSlug: string) => Promise<Result<T>>;
  children: (data: T, context: EventWorkspaceContext) => ReactNode;
}

/** Tek veri kaynaklı panel sayfaları için ortak iskelet: rol varyantı → yükleme → hazır/hata. */
export function RolePage<T>({ params, searchParams, area, title, description, roles, load, children }: Props<T>) {
  return (
    <WorkspaceFrame params={params} searchParams={searchParams} area={area}>
      {async (context) => {
        if (!roles.includes(context.activeRole)) return <PageHeader title={title} />;
        const r = await load(context.event.slug);
        return (
          <>
            <PageHeader title={title} description={description} />
            {r.status === "ready" ? children(r.data, context) : (
              <StateMessage kind="error" title="Bu sayfa şu anda yüklenemedi.">
                Diğer bölümleri kullanmaya devam edebilirsin. Tekrar dene.
              </StateMessage>
            )}
          </>
        );
      }}
    </WorkspaceFrame>
  );
}
