import type { ReactNode } from "react";
import { AREA_CATALOG, WorkspaceShell } from "@/features/event-shell";
import { previewHref } from "./preview-links";
import type { EventWorkspaceContext } from "@/features/event-shell";

/** YALNIZ önizleme: sekmeler gerçek /panel rotaları yerine önizleme sayfaları arasında gezer; rolün TÜM sekmeleri görünür. */
export function PreviewShell({ context, children, ...rest }: { context: EventWorkspaceContext; children: ReactNode; activeSegment?: string; quickActionSlot?: ReactNode; showCompanionLane?: boolean }) {
  const full = { ...context, allowedAreas: AREA_CATALOG[context.activeRole].map((a) => a.segment) };
  return <WorkspaceShell context={full} tabHref={previewHref} {...rest}>{children}</WorkspaceShell>;
}
