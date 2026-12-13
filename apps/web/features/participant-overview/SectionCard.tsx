import type { ReactNode } from "react";
import { Skeleton, StateMessage } from "@/ui";
import type { Section } from "./types";
import styles from "./ParticipantOverview.module.css";

interface SectionCardProps<T> {
  title: string;
  section: Section<T>;
  emptyTitle: string;
  emptyText?: string;
  retryHref?: string;
  /** Veri hazırken içerik. */
  render: (data: T) => ReactNode;
  className?: string;
}

/** Bölüm başına bağımsız durum: loading / empty / error / ready. Bir bölümün hatası sayfayı kapatmaz. */
export function SectionCard<T>({ title, section, emptyTitle, emptyText, retryHref, render, className }: SectionCardProps<T>) {
  const id = `sec-${title.replace(/\s+/g, "-").toLocaleLowerCase("tr-TR")}`;
  return (
    <section className={`${styles.card} ${className ?? ""}`} aria-labelledby={id} aria-busy={section.status === "loading" || undefined}>
      <h2 id={id} className={styles.cardTitle}>{title}</h2>
      {section.status === "loading" && (
        <div className={styles.skeletons}><Skeleton height={20} width="60%" /><Skeleton height={44} /></div>
      )}
      {section.status === "ready" && render(section.data)}
      {section.status === "empty" && <p className={styles.empty}><strong>{emptyTitle}</strong>{emptyText && <><br />{emptyText}</>}</p>}
      {section.status === "error" && (
        <StateMessage kind="error" title="Bu bölüme ait veriler geçici olarak görüntülenemiyor." correlationId={section.correlationId}
          action={retryHref ? <a className={styles.retry} href={retryHref}>Bölümü yeniden yükle</a> : undefined}>
          Diğer çalışma alanlarını kullanmaya devam edebilirsiniz.
        </StateMessage>
      )}
    </section>
  );
}
