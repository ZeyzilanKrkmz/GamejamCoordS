"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button, StateMessage } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import { changeAttendance, closeAttendance, openAttendance, pollAttendance } from "./actions";
import { InstructorSessionPanel } from "./InstructorSessionPanel";
import type { InstructorPageData, InstructorSessionData, ManualChange, MutationResult } from "./types";
import styles from "./InstructorSessionPanel.module.css";

const POLL_MS = 5000;

interface Props {
  eventSlug: string;
  role: string;
  data: InstructorPageData;
  readOnly: boolean;
  /** Demo verisinde yoklama/yazma yapılmaz. */
  live: boolean;
}

export function InstructorAttendance({ eventSlug, role, data, readOnly, live }: Props) {
  const { sessions, selectedId, session, trainings } = data;
  return (
    <div className={styles.page}>
      {sessions.length > 1 && (
        <nav aria-label="Açık oturumlar" className={styles.row}>
          {sessions.map((s) => (
            <Link key={s.sessionId} aria-current={s.sessionId === selectedId ? "page" : undefined}
              href={`/panel/${encodeURIComponent(eventSlug)}/yoklama?rol=${encodeURIComponent(role)}&oturum=${encodeURIComponent(s.sessionId)}`}>
              {s.title}
            </Link>
          ))}
        </nav>
      )}
      {session && selectedId ? (
        <LiveSession key={selectedId} eventSlug={eventSlug} sessionId={selectedId} initial={session} readOnly={readOnly} live={live} />
      ) : (
        <StateMessage kind="empty" title="Açık yoklama oturumu yok.">
          {readOnly ? "Eğitmen oturum açtığında burada izleyebilirsin." : "Aşağıdan bir eğitim seçip oturum açabilirsin."}
        </StateMessage>
      )}
      {!readOnly && live && <OpenSessionForm eventSlug={eventSlug} trainings={trainings} hasOpen={sessions.length > 0} />}
    </div>
  );
}

function LiveSession({ eventSlug, sessionId, initial, readOnly, live }: { eventSlug: string; sessionId: string; initial: InstructorSessionData; readOnly: boolean; live: boolean }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [stale, setStale] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => setData(initial), [initial]);

  const poll = useCallback(async () => {
    const r = await pollAttendance(eventSlug, sessionId, readOnly).catch(() => ({ status: "unavailable" }) as const);
    setStale(r.status === "unavailable");
    if (r.status === "ready") setData(r.data);
    if (r.status === "closed") {
      setData((d) => ({ ...d, status: "closed", qr: null }));
      router.refresh();
    }
  }, [eventSlug, sessionId, readOnly, router]);

  // Kod süresi dolarken, aksi halde her 5 sn'de bir yenilenir; aynı anda tek istek.
  useEffect(() => {
    if (!live || data.status === "closed") return;
    const left = data.qr ? new Date(data.qr.expiresAt).getTime() - Date.now() : POLL_MS;
    const id = window.setTimeout(() => void poll().finally(() => setAttempt((n) => n + 1)), Math.min(POLL_MS, Math.max(1000, left)));
    return () => clearTimeout(id);
  }, [live, data.status, data.qr, attempt, poll]);

  async function change(c: ManualChange): Promise<MutationResult> {
    const result = await changeAttendance(eventSlug, sessionId, c);
    await poll();
    return result;
  }

  return (
    <>
      {stale && <p className={styles.err} role="status">Canlı bilgiler güncellenemiyor; gördüklerin eski olabilir. Yeniden deneniyor.</p>}
      <InstructorSessionPanel data={data} readOnly={readOnly}
        onManualChange={live && !readOnly ? change : undefined}
        onCloseSession={live && !readOnly ? () => closeAttendance(eventSlug, sessionId) : undefined} />
    </>
  );
}

function OpenSessionForm({ eventSlug, trainings, hasOpen }: { eventSlug: string; trainings: InstructorPageData["trainings"]; hasOpen: boolean }) {
  const [trainingId, setTrainingId] = useState("");
  const [duration, setDuration] = useState(30);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selected = trainings.some((t) => t.id === trainingId) ? trainingId : (trainings[0]?.id ?? "");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pending || !selected) return;
    setPending(true); setError(null);
    const r = await openAttendance(eventSlug, selected, duration).catch((): MutationResult => ({ ok: false }));
    setPending(false);
    if (!r.ok) setError(r.message ?? "Oturum açılamadı. Tekrar dene.");
  }

  if (trainings.length === 0) return hasOpen ? null : <p className={styles.muted}>Sana atanmış bir eğitim bulunmuyor.</p>;
  return (
    <form onSubmit={submit} className={styles.card} aria-labelledby="ins-open">
      <h2 id="ins-open" className={styles.h2}>Yoklama oturumu aç</h2>
      <label>Eğitim{" "}
        <select value={selected} onChange={(e) => setTrainingId(e.target.value)}>
          {trainings.map((t) => <option key={t.id} value={t.id}>{t.title} · {formatTrDateTime(t.startsAt)}</option>)}
        </select>
      </label>
      <label>Süre{" "}
        <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
          {[15, 30, 60, 90].map((m) => <option key={m} value={m}>{m} dakika</option>)}
        </select>
      </label>
      {error && <p className={styles.err} role="alert">{error}</p>}
      <Button type="submit" variant="primary" loading={pending}>{pending ? "Açılıyor…" : "Oturumu aç"}</Button>
    </form>
  );
}
