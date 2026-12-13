"use client";

import { Button } from "@/ui";
import { useCompanion } from "@/features/companion";
import { DevlogDialog } from "@/features/task-journal";
import type { DevlogValues } from "@/features/task-journal";
import { useState } from "react";

/** YALNIZ önizleme: sunucu başarısını taklit eder. Ürün kodunda dinozor yalnız gerçek sunucu onayından sonra tetiklenir. */
export function PreviewTools() {
  const c = useCompanion();
  const [fail, setFail] = useState(false);

  async function fakeSubmit(_v: DevlogValues) {
    await new Promise((r) => setTimeout(r, 900));
    return fail ? { ok: false as const, correlationId: "c0ffee-1234" } : { ok: true as const, id: "srv-1" };
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <Button onClick={() => c.trigger("task_done")}>Görev tamamlandı</Button>
      <Button onClick={() => c.trigger("attendance_ok")}>Yoklama alındı</Button>
      <Button onClick={() => c.trigger("milestone")}>Kilometre taşı</Button>
      <label style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Devlog gönderimi hata versin
      </label>
      <DevlogDialog onSubmit={fakeSubmit} />
    </div>
  );
}
