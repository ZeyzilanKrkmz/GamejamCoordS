import { StateMessage, StatusBadge } from "@/ui";
import { formatTrDateTime } from "@/lib/format-date";
import type { CertificateResult } from "./types";
import styles from "./Archive.module.css";

/** Karar sunucunundur. İptal edilmiş sertifika ASLA "doğrulandı" gösterilmez. */
export function CertificateView({ result }: { result: CertificateResult }) {
  if (result.state === "not_found")
    return <StateMessage kind="empty" title="Sertifika bulunamadı.">Kodu kontrol edip tekrar dene.</StateMessage>;
  if (result.state === "revoked")
    return (
      <section className={styles.card} aria-labelledby="c-h" role="status">
        <h1 id="c-h" className={styles.h1}>Bu sertifika geçerli değil</h1>
        <p><StatusBadge tone="danger">İptal edildi</StatusBadge></p>
        {result.eventName && <p>{result.eventName}</p>}
        {result.revokedAt && <p className={styles.muted}>{formatTrDateTime(result.revokedAt)} tarihinde iptal edildi.</p>}
      </section>
    );
  return (
    <section className={styles.card} aria-labelledby="c-h" role="status">
      <h1 id="c-h" className={styles.h1}>Sertifika doğrulandı</h1>
      <p><StatusBadge tone="success">Geçerli</StatusBadge></p>
      <dl className={styles.dl}>
        <dt>Katılımcı</dt><dd>{result.holderName}</dd>
        <dt>Etkinlik</dt><dd>{result.eventName}</dd>
        <dt>Tür</dt><dd>{result.kind}</dd>
        <dt>Veriliş</dt><dd>{formatTrDateTime(result.issuedAt)}</dd>
      </dl>
    </section>
  );
}
