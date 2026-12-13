"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Skeleton, StateMessage } from "@/ui";
import { cx } from "@/ui/cx";
import { formatTrDateTime } from "@/lib/format-date";
import type { ActivityDay, ActivityGridState } from "./types";
import styles from "./ActivityGrid.module.css";

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

/** "YYYY-MM-DD" → gün/ay metni; saat dilimi dönüşümü YOK (düz tarih). */
function dayLabel(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}
/** Pazartesi=0 … Pazar=6 */
function weekdayIndex(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

function describe(day: ActivityDay): string {
  if (day.isFuture) return `${dayLabel(day.date)} · gelecek tarih`;
  const parts: string[] = [];
  if (day.tasks) parts.push(`${day.tasks} görev`);
  if (day.devlogs) parts.push(`${day.devlogs} devlog`);
  if (day.attendance) parts.push(`${day.attendance} yoklama`);
  if (day.milestones) parts.push(`${day.milestones} kilometre taşı`);
  return `${dayLabel(day.date)} · ${parts.length ? parts.join(", ") : "doğrulanmış etkinlik yok"}`;
}

function Grid({ days }: { days: ActivityDay[] }) {
  const [focusIdx, setFocusIdx] = useState(() => {
    const lastPast = [...days].reverse().findIndex((d) => !d.isFuture);
    return lastPast === -1 ? 0 : days.length - 1 - lastPast;
  });
  const [detailIdx, setDetailIdx] = useState<number | null>(null);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const scroller = useRef<HTMLDivElement>(null);

  /* Hafta sütunları: ilk günün haftanın gününe göre başa boşluk eklenir. */
  const { weeks } = useMemo(() => {
    const lead = weekdayIndex(days[0].date);
    const cells: Array<number | null> = [...Array<null>(lead).fill(null), ...days.map((_, i) => i)];
    const cols: Array<Array<number | null>> = [];
    for (let i = 0; i < cells.length; i += 7) cols.push(cells.slice(i, i + 7));
    return { weeks: cols };
  }, [days]);

  useEffect(() => { if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth; }, []);

  function move(next: number) {
    if (next < 0 || next >= days.length) return;
    setFocusIdx(next);
    refs.current[next]?.focus();
  }

  function onKey(e: React.KeyboardEvent, i: number) {
    const map: Record<string, number> = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 };
    if (e.key in map) { e.preventDefault(); move(i + map[e.key]); }
    else if (e.key === "Home") { e.preventDefault(); move(0); }
    else if (e.key === "End") { e.preventDefault(); move(days.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDetailIdx(i); }
  }

  const shown = detailIdx ?? focusIdx;

  return (
    <>
      <div className={styles.scroller} ref={scroller}>
        {/* Satır = haftanın günü, hücre = hafta. Tek tab durağı (roving tabindex); oklarla gezilir. */}
        <div role="grid" aria-label="Katkı izi: günlük etkinlik düzeyi" className={styles.grid}>
          {WEEKDAYS.map((wd, row) => (
            <div role="row" key={wd} className={styles.row}>
              <span className={styles.wd} role="rowheader">{row % 2 === 0 ? wd : ""}</span>
              {weeks.map((col, c) => {
                const idx = col[row];
                if (idx === null || idx === undefined) return <span key={c} className={styles.blank} role="presentation" />;
                const day = days[idx];
                return (
                  <span role="gridcell" key={c} className={styles.cellWrap}>
                    <button
                      type="button"
                      ref={(el) => { refs.current[idx] = el; }}
                      tabIndex={idx === focusIdx ? 0 : -1}
                      aria-label={describe(day)}
                      data-level={day.isFuture ? "future" : day.level}
                      className={cx(styles.cell, day.isFuture && styles.future)}
                      onFocus={() => setFocusIdx(idx)}
                      onMouseEnter={() => setDetailIdx(idx)}
                      onMouseLeave={() => setDetailIdx(null)}
                      onClick={() => setDetailIdx(idx)}
                      onKeyDown={(e) => onKey(e, idx)}
                    />
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {/* Hover/odak/dokunma ile aynı detay: yalnız hover'a bağlı değil. */}
      <p className={styles.detail} role="status" aria-live="polite">{describe(days[shown])}</p>
      <div className={styles.legend} aria-label="Lejant">
        <span>Az</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={styles.legendItem}><span className={styles.swatch} data-level={l} />{l}</span>
        ))}
        <span>Çok</span>
        <span className={styles.legendItem}><span className={cx(styles.swatch, styles.future)} data-level="future" />Gelecek</span>
      </div>
    </>
  );
}

export function ActivityGrid({ state, retryHref }: { state: ActivityGridState; retryHref?: string }) {
  switch (state.status) {
    case "loading":
      return <div aria-busy="true"><Skeleton height={7 * 16} /></div>;
    case "no-range":
      return <p className={styles.note}>Etkinlik tarih aralığı henüz belli değil.</p>;
    case "empty-range":
      return <p className={styles.note}>Bu dönemde doğrulanmış etkinlik yok. İlk kare, ilk görevinle yeşerecek.</p>;
    case "error":
      return (
        <StateMessage kind="error" title="Katkı izi şu anda yüklenemedi." correlationId={state.correlationId}
          action={retryHref ? <a href={retryHref} className={styles.retry}>Tekrar dene</a> : undefined}>
          Diğer alanları kullanmaya devam edebilirsin.
        </StateMessage>
      );
    case "ready":
    case "partial-cache": {
      const { range } = state;
      return (
        <div>
          {state.status === "partial-cache" && (
            <p className={styles.stale} role="status">Güncellenemedi · Son güncelleme: {formatTrDateTime(state.updatedAt)}</p>
          )}
          <Grid days={range.days} />
          <p className={styles.totals}>
            Bu dönemde {range.totals.activeDays} aktif gün · {range.totals.tasks} görev · {range.totals.attendance} yoklama · {range.totals.devlogs} devlog
          </p>
        </div>
      );
    }
  }
}
