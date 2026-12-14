import type { ReactNode } from "react";
import { StatusBadge } from "@/ui";
import type { BadgeTone } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import type { ParticipantAttendanceData, SessionStatus } from "./types";
import styles from "./ParticipantAttendanceView.module.css";

const STATUS: Record<SessionStatus, { text: string; tone: BadgeTone }> = {
  present: { text: "Katıldı", tone: "success" },
  absent: { text: "Katılmadı", tone: "danger" },
  excused: { text: "Mazeretli", tone: "info" },
  upcoming: { text: "Yaklaşan", tone: "neutral" },
  open: { text: "Oturum açık", tone: "info" },
};

/** Devam yüzdesi tek başına renkle verilmez: "%80 · 8/10 oturum". Yüzde sunucudandır. */
export function ParticipantAttendanceView({ data, joinSlot }: { data: ParticipantAttendanceData; joinSlot?: ReactNode }) {
  return (
    <div className={styles.page}>
      <section className={styles.card} aria-labelledby="att-sum">
        <h2 id="att-sum" className={styles.h2}>Devam durumun</h2>
        <p className={styles.big}>{data.ratePercent === null ? "Henüz oturum yok" : `%${data.ratePercent} · ${data.attended}/${data.total} oturum`}</p>
        {joinSlot}
      </section>
      <section aria-labelledby="att-list">
        <h2 id="att-list" className={styles.h2}>Oturumlar</h2>
        {data.sessions.length === 0 ? (
          <p className={styles.muted}>Henüz yoklama oturumu yok.</p>
        ) : (
          <table className={styles.table}>
            <thead><tr><th scope="col">Oturum</th><th scope="col">Tarih</th><th scope="col">Durum</th></tr></thead>
            <tbody>
              {data.sessions.map((s) => (
                <tr key={s.id}>
                  <th scope="row">{s.name}</th>
                  <td><time dateTime={s.at}>{formatTrDateTime(s.at)}</time></td>
                  <td><StatusBadge tone={STATUS[s.status].tone}>{STATUS[s.status].text}</StatusBadge></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
