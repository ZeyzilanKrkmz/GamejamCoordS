import { Suspense } from "react";
import type { ReactNode } from "react";
import { GlobalTopBar } from "./GlobalTopBar";
import { EventIdentityRow } from "./EventIdentityRow";
import { CompanionLane, CompanionProvider } from "@/features/companion";
import { EventContextSwitcher } from "./EventContextSwitcher";
import { RepoTabNav } from "./RepoTabNav";
import { ContextNotice } from "./ContextNotice";
import { ActivityRails } from "./ActivityRails";
import { UnsavedChangesProvider } from "./unsaved";
import { buildTabs } from "./nav-catalog";
import type { EventWorkspaceContext, RoleKey } from "./types";
import styles from "./WorkspaceShell.module.css";

interface WorkspaceShellProps {
  context: EventWorkspaceContext;
  children: ReactNode;
  /** UI-6: role göre yoklama hızlı eylemi. */
  quickActionSlot?: ReactNode;
  showCompanionLane?: boolean;
  /** Yalnız önizleme/test: aktif sekmeyi rotadan değil bu değerden okur. */
  activeSegment?: string;
  /** Yalnız önizleme/test: sekme bağlantılarını gerçek panel rotaları yerine verilen adreslere çevirir. */
  tabHref?: (segment: string, role: RoleKey) => string;
}

/**
 * Sıra (01 §5): top bar → identity row → sekme çubuğu → içerik (page header sayfada) → companion lane.
 * Bu bileşen yetki kararı vermez; context sunucuda doğrulanmış olarak gelmelidir.
 */
export function WorkspaceShell({ context, children, quickActionSlot, showCompanionLane = true, activeSegment, tabHref }: WorkspaceShellProps) {
  return (
    <UnsavedChangesProvider>
      <CompanionProvider>
      <div className={styles.shell}>
        <GlobalTopBar contextSlot={<EventContextSwitcher context={context} />} />
        <EventIdentityRow context={context} actionSlot={quickActionSlot} />
        <div className={styles.tabs}><RepoTabNav tabs={buildTabs(context, tabHref)} activeSegment={activeSegment} /></div>
        <Suspense fallback={null}><ContextNotice /></Suspense>
        <ActivityRails />
        <main id="icerik" tabIndex={-1} className={styles.main}>{children}</main>
        {showCompanionLane && <CompanionLane />}
      </div>
      </CompanionProvider>
    </UnsavedChangesProvider>
  );
}
