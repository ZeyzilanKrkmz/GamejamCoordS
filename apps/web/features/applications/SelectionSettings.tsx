"use client";

import { useState } from "react";
import type { ScoringCriterion } from "@baun/contracts";
import { Button, Field } from "@/ui";
import { useRegisterUnsaved } from "@/features/event-shell/unsaved";
import { saveCriteria, saveSelectionSettings, type SettingsResult } from "./actions";
import styles from "./CandidateReview.module.css";

interface Props {
  eventSlug: string;
  capacity: number | null;
  priorRejectionBonus: number;
  criteria: ScoringCriterion[];
  criteriaLocked: boolean;
}

interface Row { key: string; label: string; weight: string; min: string; max: string }

const toRow = (c: ScoringCriterion): Row => ({ key: c.key, label: c.label, weight: String(c.weight), min: String(c.min), max: String(c.max) });

/** Anahtar kalıcıdır (puanlar onunla saklanır); yeni satır boş olan ilk numarayı alır. */
function emptyRow(rows: Row[]): Row {
  let n = 1;
  while (rows.some((r) => r.key === `kriter_${n}`)) n++;
  return { key: `kriter_${n}`, label: "", weight: "", min: "1", max: "5" };
}

const UNKNOWN: SettingsResult = { ok: false, message: "İşlem tamamlanmadı. Değişikliklerin kaydedilmiş sayılmıyor. Tekrar dene." };

/** Kontenjan, önceki ret bonusu ve değerlendirme kriterleri. Doğrulama sunucudadır; buradaki yalnız ergonomi. */
export function SelectionSettings({ eventSlug, capacity, priorRejectionBonus, criteria, criteriaLocked }: Props) {
  const [quota, setQuota] = useState(capacity === null ? "" : String(capacity));
  const [bonus, setBonus] = useState(String(priorRejectionBonus));
  const [rows, setRows] = useState<Row[]>(() => (criteria.length ? criteria.map(toRow) : [emptyRow([])]));
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState<"quota" | "criteria" | null>(null);
  const [msg, setMsg] = useState<{ at: "quota" | "criteria"; ok: boolean; text: string } | null>(null);
  useRegisterUnsaved("selection-settings", dirty);

  const total = rows.reduce((sum, r) => sum + (Number(r.weight) || 0), 0);
  const complete = rows.every((r) => r.label.trim().length >= 2 && r.weight !== "" && r.min !== "" && r.max !== "" && Number(r.max) > Number(r.min));

  function change(index: number, patch: Partial<Row>) {
    setRows(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
    setDirty(true); setMsg(null);
  }

  async function run(at: "quota" | "criteria", action: () => Promise<SettingsResult>, done: string) {
    if (pending) return;
    setPending(at); setMsg(null);
    const r = await action().catch(() => UNKNOWN);
    setPending(null);
    if (r.ok) setDirty(false);
    setMsg({ at, ok: r.ok, text: r.ok ? done : r.message });
  }

  const note = (at: "quota" | "criteria") =>
    msg?.at === at && <p className={msg.ok ? styles.ok : styles.err} role={msg.ok ? "status" : "alert"}>{msg.text}</p>;

  return (
    <>
      <section className={styles.panel} aria-labelledby="quota-h">
        <h2 id="quota-h" className={styles.h2}>Kontenjan</h2>
        <Field label="Kontenjan" required type="number" inputMode="numeric" min={0} value={quota}
          onChange={(e) => { setQuota(e.target.value); setDirty(true); setMsg(null); }} />
        <Field label="Önceki ret bonusu" help="Daha önce reddedilmiş adayın ortalamasına eklenen puan (0-100)." type="number" inputMode="numeric" min={0} max={100}
          value={bonus} onChange={(e) => { setBonus(e.target.value); setDirty(true); setMsg(null); }} />
        {note("quota")}
        <div>
          <Button variant="primary" disabled={quota === ""} loading={pending === "quota"}
            onClick={() => void run("quota", () => saveSelectionSettings(eventSlug, Number(quota), Number(bonus) || 0), "Kontenjan kaydedildi.")}>Kontenjanı kaydet</Button>
        </div>
      </section>

      <section className={styles.panel} aria-labelledby="crit-h" style={{ marginTop: 24 }}>
        <h2 id="crit-h" className={styles.h2}>Değerlendirme kriterleri</h2>
        {criteriaLocked && <p role="status">Puanlama başladığı için kriterler değiştirilemez.</p>}
        {rows.map((r, i) => (
          <fieldset key={r.key} className={styles.fieldset} disabled={criteriaLocked}>
            <legend>Kriter {i + 1}</legend>
            <Field label="Kriter adı" required maxLength={120} value={r.label} onChange={(e) => change(i, { label: e.target.value })} />
            <Field label="Ağırlık (%)" required type="number" inputMode="numeric" min={1} max={100} value={r.weight} onChange={(e) => change(i, { weight: e.target.value })} />
            <Field label="En düşük puan" required type="number" inputMode="numeric" min={0} max={100} value={r.min} onChange={(e) => change(i, { min: e.target.value })} />
            <Field label="En yüksek puan" required type="number" inputMode="numeric" min={0} max={100} value={r.max} onChange={(e) => change(i, { max: e.target.value })} />
            {rows.length > 1 && !criteriaLocked && (
              <div><Button variant="danger" onClick={() => { setRows(rows.filter((_, j) => j !== i)); setDirty(true); setMsg(null); }}>Kriteri kaldır</Button></div>
            )}
          </fieldset>
        ))}
        <p className={styles.total}>Ağırlık toplamı: <strong>%{total}</strong> (tam %100 olmalı)</p>
        {note("criteria")}
        {!criteriaLocked && (
          <div className={styles.row}>
            <Button disabled={rows.length >= 10} onClick={() => { setRows([...rows, emptyRow(rows)]); setDirty(true); }}>Kriter ekle</Button>
            <Button variant="primary" disabled={total !== 100 || !complete} loading={pending === "criteria"}
              onClick={() => void run("criteria", () => saveCriteria(eventSlug, rows.map((r) => ({ key: r.key, label: r.label.trim(), weight: Number(r.weight), min: Number(r.min), max: Number(r.max) }))), "Kriterler kaydedildi.")}>Kriterleri kaydet</Button>
          </div>
        )}
      </section>
    </>
  );
}
