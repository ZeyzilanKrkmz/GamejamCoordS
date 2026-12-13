"use client";

import { UserList } from "@/features/system/UserList";

/** YALNIZ önizleme: sunucu cevabını taklit eder. */
export function UsersPreview() {
  return <UserList onSetActive={async () => { await new Promise((r) => setTimeout(r, 600)); return { ok: true }; }} users={[
    { id: "u1", name: "Elif Kaya", email: "elif@example.edu.tr", active: true, lastSeenAt: "2026-12-08T08:00:00Z" },
    { id: "u2", name: "Mehmet Demir", email: "mehmet@example.edu.tr", active: false },
  ]} />;
}
