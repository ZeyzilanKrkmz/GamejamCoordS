"use client";

import { useState } from "react";
import { Button, Dialog, StateMessage, StatusBadge } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import type { SetActiveResult, SystemUser } from "./types";
import styles from "./System.module.css";

interface Props { users: SystemUser[]; onSetActive: (id: string, active: boolean) => Promise<SetActiveResult> }

/** Pasifleştirme yüksek risklidir: hedef + etki + geri alma açık yazılır; sunucu onayı olmadan durum değişmez. */
export function UserList({ users, onSetActive }: Props) {
  const [state, setState] = useState<Record<string, boolean>>(() => Object.fromEntries(users.map((u) => [u.id, u.active])));
  const [target, setTarget] = useState<SystemUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  if (users.length === 0) return <StateMessage kind="empty" title="Kullanıcı bulunamadı." />;

  async function run(u: SystemUser, active: boolean) {
    if (busy) return;
    setBusy(true); setErr(null); setDone(null);
    const r = await onSetActive(u.id, active).catch(() => ({ ok: false, kind: "error" } as SetActiveResult));
    setBusy(false);
    if (r.ok) { setState((s) => ({ ...s, [u.id]: active })); setTarget(null); setDone(`${u.name} ${active ? "etkinleştirildi" : "pasifleştirildi"} ve denetim kaydına eklendi.`); }
    else if (r.kind === "forbidden") setErr("Bu işlem için yetkin yok.");
    else setErr(`İşlem tamamlanmadı. Değişiklik kaydedilmiş sayılmıyor. Tekrar dene.${r.correlationId ? ` Sorun sürerse destek ekibine şu kodu ilet: ${r.correlationId}` : ""}`);
  }

  return (
    <div>
      {done && <p className={styles.ok} role="status">{done}</p>}
      <div className={styles.wrap}>
        <table className={styles.table}>
          <caption className={styles.caption}>Kullanıcılar · toplam {users.length}</caption>
          <thead><tr><th scope="col">Ad</th><th scope="col">E-posta</th><th scope="col">Durum</th><th scope="col">Son görülme</th><th scope="col"><span className={styles.sr}>İşlem</span></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <th scope="row">{u.name}</th>
                <td>{u.email}</td>
                <td><StatusBadge tone={state[u.id] ? "success" : "archived"}>{state[u.id] ? "Aktif" : "Pasif"}</StatusBadge></td>
                <td>{u.lastSeenAt ? formatTrDateTime(u.lastSeenAt) : "—"}</td>
                <td>
                  {state[u.id]
                    ? <Button variant="danger" onClick={() => { setErr(null); setTarget(u); }} aria-label={`${u.name}: pasifleştir`}>Pasifleştir</Button>
                    : <Button onClick={() => void run(u, true)} loading={busy} aria-label={`${u.name}: etkinleştir`}>Etkinleştir</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={target !== null} onOpenChange={(o) => { if (!o && !busy) setTarget(null); }} title={target ? `${target.name} pasifleştirilsin mi?` : ""}
        description="Etki: kullanıcı oturum açamaz ve tüm etkinliklerdeki erişimini kaybeder. Geri alma: Etkinleştir ile tekrar açabilirsin. Bu işlem denetim kaydına yazılır.">
        {err && <p className={styles.err} role="alert">{err}</p>}
        <div className={styles.row}>
          <Button onClick={() => setTarget(null)} disabled={busy}>Vazgeç</Button>
          {target && <Button variant="danger" loading={busy} onClick={() => void run(target, false)}>{busy ? "Pasifleştiriliyor…" : "Pasifleştir"}</Button>}
        </div>
      </Dialog>
    </div>
  );
}
