"use client";

import { useEffect, useState } from "react";
import { AttendanceQuickAction } from "@/features/attendance/AttendanceQuickAction";
import { previewHref } from "../preview-links";
import { InstructorSessionPanel } from "@/features/attendance/InstructorSessionPanel";
import type { Attendee, InstructorSessionData, JoinOutcome } from "@/features/attendance/types";

/** YALNIZ önizleme: sunucu cevabını taklit eder. Ürün kodunda sonuç yalnız gerçek API'den gelir. */
export function QuickPreview({ sonuc, durum }: { sonuc: string; durum: "active" | "closed" | "joined" }) {
  async function submit(raw: string): Promise<JoinOutcome> {
    await new Promise((r) => setTimeout(r, sonuc === "yavas" ? 4000 : 900));
    switch (sonuc) {
      case "duplicate": return { kind: "duplicate", firstAt: "2026-12-08T07:03:00Z" };
      case "expired": return { kind: "expired" };
      case "wrong": return { kind: "wrong_session" };
      case "invalid": return { kind: "invalid" };
      case "hata": return { kind: "unavailable", correlationId: "c0ffee-1234" };
      default: return raw ? { kind: "success", at: "2026-12-08T07:05:00Z", sessionName: "Unity Temelleri — Oturum 4" } : { kind: "invalid" };
    }
  }
  const state = durum === "closed" ? { state: "closed" as const, nextSession: { name: "Oyun Tasarımı — Oturum 5", at: "2026-12-10T07:00:00Z" } }
    : durum === "joined" ? { state: "joined" as const, sessionName: "Unity Temelleri — Oturum 4", at: "2026-12-08T07:05:00Z" }
    : { state: "active" as const, sessionName: "Unity Temelleri — Oturum 4" };
  return <AttendanceQuickAction role="participant" eventSlug="game-jam-2026" state={state} onSubmit={submit} href={previewHref("yoklama", "participant")} />;
}

const NAMES = ["Elif Kaya", "Mehmet Demir", "Ayşe Yıldız ve Çok Uzun Soyadlı Katılımcı", "Can Şahin", "Zeynep Arslan"];

export function InstructorPreview({ readOnly }: { readOnly: boolean }) {
  const [n, setN] = useState(0);
  const [attendees, setAttendees] = useState<Attendee[]>(
    NAMES.map((name, i) => ({ userId: `u${i}`, name, status: i < 3 ? "present" : "absent", at: i < 3 ? "2026-12-08T07:0" + i + ":00Z" : undefined, locked: i === 0 })),
  );
  const [open, setOpen] = useState(true);
  const [expires, setExpires] = useState(() => Date.now() + 30000);

  useEffect(() => {
    const id = setInterval(() => { setN((v) => v + 1); setExpires(Date.now() + 30000); }, 30000);
    return () => clearInterval(id);
  }, []);

  const data: InstructorSessionData = {
    sessionName: "Unity Temelleri — Oturum 4",
    status: open ? "open" : "closed",
    qr: open ? { value: `demo-signed-${n}`, expiresAt: new Date(expires).toISOString() } : null,
    presentCount: attendees.filter((a) => a.status === "present").length,
    expectedCount: attendees.length,
    attendees,
  };
  return (
    <InstructorSessionPanel data={data} readOnly={readOnly}
      onManualChange={async (c) => {
        await new Promise((r) => setTimeout(r, 600));
        if (c.reason.includes("hata")) return { ok: false, correlationId: "c0ffee-1234" };
        setAttendees((list) => list.map((a) => (a.userId === c.userId ? { ...a, status: c.to } : a)));
        return { ok: true };
      }}
      onCloseSession={async () => { await new Promise((r) => setTimeout(r, 600)); setOpen(false); return { ok: true }; }} />
  );
}
