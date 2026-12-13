"use client";

import { useState } from "react";
import { Button, Dialog } from "@/ui";
import { DevlogComposer } from "./DevlogComposer";
import type { DevlogResult, DevlogValues } from "./DevlogComposer";

/** "Yeni devlog yaz" ikincil eylemi + diyalog. Başarıda diyalog kapanır; sayfa yeni durumu sunucudan gösterir. */
export function DevlogDialog({ onSubmit }: { onSubmit: (v: DevlogValues) => Promise<DevlogResult> }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} aria-haspopup="dialog">Yeni devlog yaz</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Yeni devlog" description="Bugün ne ilerledi? Kısa bir not yeterli.">
        <DevlogComposer onSubmit={onSubmit} onDone={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
