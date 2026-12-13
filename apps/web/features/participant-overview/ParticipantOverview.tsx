import { ButtonLink, CriticalDate, StatusBadge } from "@/ui";
import type { BadgeTone } from "@/ui";
import { formatTrTime } from "@/lib/format-date";
import { livePanelLinks } from "@/lib/panel-links";
import type { PanelLinks } from "@/lib/panel-links";
import { formatTrDateTime } from "@/lib/format-date";
import { SectionCard } from "./SectionCard";
import type { ParticipantOverviewData, SubmissionState } from "./types";
import styles from "./ParticipantOverview.module.css";

const SUBMISSION_LABEL: Record<SubmissionState, { text: string; tone: BadgeTone }> = {
  none: { text: "Henüz proje sürümü bulunmuyor", tone: "neutral" },
  scanning: { text: "Güvenlik doğrulaması devam ediyor", tone: "info" },
  ready: { text: "Ön incelemeye hazır", tone: "success" },
  final: { text: "Jüri değerlendirmesi için kesinleştirildi", tone: "success" },
  locked: { text: "Proje teslim süresi sona erdi", tone: "locked" },
};

interface Props {
  eventSlug: string;
  data: ParticipantOverviewData;
  /** UI-5: katkı izi mini görünümü (ActivityGrid). */
  activityGridSlot?: React.ReactNode;
  /** Önizleme: bağlantı üreticisi. Varsayılan gerçek /panel rotalarıdır. */
  links?: PanelLinks;
}

/**
 * Öncelik sırası (02 §3) DOM sırasıdır: 1 tek ana eylem → 2 yoklama → 3 program → 4 görev/katkı → 5 takım →
 * 6 teslim → son aktivite. Sayfada TEK baskın primary (sıradaki eylem); diğer bağlantılar ikincil.
 */
export function ParticipantOverview({ eventSlug, data, activityGridSlot, links = livePanelLinks(eventSlug) }: Props) {
  const to = (segment: string) => links(segment, { rol: "participant" });
  const retry = to("genel");

  return (
    <div className={styles.grid}>
      <SectionCard title="Öncelikli işlem" section={data.nextAction} emptyTitle="Şu anda bekleyen zorunlu bir işlem bulunmuyor."
        retryHref={retry} className={styles.wide}
        render={(a) => (
          <div className={styles.next}>
            <div>
              <p className={styles.nextTitle}>{a.title}</p>
              {a.description && <p className={styles.muted}>{a.description}</p>}
            </div>
            <ButtonLink variant="primary" href={a.href}>{a.label}</ButtonLink>
          </div>
        )} />

      <SectionCard title="Katılım kaydı" section={data.attendance} emptyTitle="Henüz planlanmış bir katılım oturumu bulunmuyor." retryHref={retry}
        render={(a) => (
          <>
            {a.activeSession ? (
              <>
                <p className={styles.strong}>Katılım kaydınızı tamamlayın</p>
                <p className={styles.muted}>{a.activeSession.name} oturumu için katılım kaydı açıktır.</p>
                <ButtonLink href={to("yoklama")}>Katılım ekranını aç</ButtonLink>
              </>
            ) : (
              <>
                <p className={styles.strong}>Katılım kaydı kapalı</p>
                <p className={styles.muted}>Şu anda katılım kaydı alınan aktif bir oturum bulunmuyor.</p>
                {a.nextSession && (
                  <p className={styles.muted}>Sonraki oturum: {a.nextSession.name}, {formatTrDateTime(a.nextSession.at)}</p>
                )}
              </>
            )}
            <p className={styles.meta}>%{a.ratePercent} · {a.attended}/{a.total} oturum</p>
          </>
        )} />

      <SectionCard title="Günlük program" section={data.program} emptyTitle="Bugün için planlanmış bir oturum bulunmuyor." retryHref={retry}
        render={(items) => (
          <ul className={styles.list}>
            {items.map((i) => (
              <li key={i.id} className={styles.row}>
                <span className={styles.mono}>{formatTrTime(i.startsAt)}{i.endsAt ? ` – ${formatTrTime(i.endsAt)}` : ""}</span>
                <span>{i.title}{i.location && <span className={styles.muted}> · {i.location}</span>}</span>
              </li>
            ))}
          </ul>
        )} />

      <SectionCard title="Çalışma günlüğü" section={data.tasks} emptyTitle="Bugün için açık bir çalışma kaydı bulunmuyor."
        emptyText="Yeni çalışma kayıtları bu bölümde yayımlanacaktır." retryHref={retry}
        render={(t) => (
          <>
            <p className={styles.strong}>{t.done}/{t.total} çalışma tamamlandı</p>
            <p className={styles.muted}>{t.activeDays} etkin çalışma günü{t.nextTaskTitle ? ` · Sıradaki çalışma: ${t.nextTaskTitle}` : ""}</p>
            <ButtonLink variant="tertiary" href={to("gorev-gunlugu")}>Çalışma günlüğünü aç</ButtonLink>
          </>
        )} />

      {activityGridSlot && (
        <section className={`${styles.card} ${styles.wide}`} aria-labelledby="sec-katki">
          <h2 id="sec-katki" className={styles.cardTitle}>Katkı izi</h2>
          {activityGridSlot}
        </section>
      )}

      <SectionCard title="Takım" section={data.team} emptyTitle="Takımın henüz kurulmadı." retryHref={retry}
        render={(t) => (
          <>
            <p className={styles.strong}>{t.name}</p>
            <p className={styles.muted}>{t.memberCount} ekip üyesi</p>
            <ButtonLink variant="tertiary" href={to("takim")}>Takım alanını aç</ButtonLink>
          </>
        )} />

      <SectionCard title="Teslim" section={data.submission} emptyTitle="Teslim bilgisi henüz yok." retryHref={retry}
        render={(s) => (
          <>
            <CriticalDate label={s.extended ? "Son teslim (uzatılmış)" : "Son teslim"} at={s.deadlineAt} />
            <StatusBadge tone={SUBMISSION_LABEL[s.state].tone}>{SUBMISSION_LABEL[s.state].text}</StatusBadge>
            <ButtonLink variant="tertiary" href={to("teslim")}>Teslim yönetimini aç</ButtonLink>
          </>
        )} />

      <SectionCard title="Son sistem hareketleri" section={data.activity} emptyTitle="Henüz kayıtlı bir sistem hareketi bulunmuyor." retryHref={retry}
        className={styles.wide}
        render={(items) => (
          <ul className={styles.list}>
            {items.map((i) => (
              <li key={i.id} className={styles.row}>
                <time className={styles.mono} dateTime={i.at}>{formatTrDateTime(i.at)}</time>
                <span>{i.text}</span>
              </li>
            ))}
          </ul>
        )} />
    </div>
  );
}
