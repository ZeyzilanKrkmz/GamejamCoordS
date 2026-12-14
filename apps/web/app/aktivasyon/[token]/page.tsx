import { InvitationResponse } from "@/features/invitations/InvitationResponse";
import { INVITATION_TOKEN } from "@/features/invitations/token";
import { PageHeader } from "@/features/event-shell";
import { PublicShell } from "@/features/site";
import { apiGet } from "@/lib/api";
import { formatTrDateTime } from "@/lib/format-date";
import { hasApi, isOfflineDemo } from "@/lib/demo-mode";
import { StateMessage } from "@/ui";

/** Belirteç adreste durur: arama motorlarına kapalı ve referrer ile dışarı sızmaz. */
export const metadata = { title: "Katılım onayı", robots: { index: false }, referrer: "no-referrer" as const };

interface Preview { eventTitle: string; state: "open" | "used" | "expired"; expiresAt: string }

export default async function Page(props: PageProps<"/aktivasyon/[token]">) {
  const { token } = await props.params;
  const res = hasApi() && INVITATION_TOKEN.test(token) ? await apiGet(`/public/invitations/${token}`) : { kind: "forbidden" as const };
  const demo: Preview | null = isOfflineDemo() && INVITATION_TOKEN.test(token)
    ? { eventTitle: "BAÜN Eğitim Kampı 2027", state: "open", expiresAt: "2026-12-29T20:00:00Z" } : null;
  const invitation = demo ?? (res.kind === "ok" ? (res.data as Preview) : null);

  return (
    <PublicShell>
      <PageHeader title="Katılım onayı" />
      {!invitation ? (
        res.kind === "forbidden"
          ? <StateMessage kind="empty" title="Davet bulunamadı.">E-postandaki bağlantıyı eksiksiz açtığından emin ol.</StateMessage>
          : <StateMessage kind="error" title="Davet şu anda doğrulanamadı.">Biraz sonra bağlantıyı yeniden aç.</StateMessage>
      ) : invitation.state === "used" ? (
        <StateMessage kind="empty" title="Bu davet daha önce yanıtlandı." />
      ) : invitation.state === "expired" ? (
        <StateMessage kind="empty" title="Davetin süresi doldu." />
      ) : (
        <>
          <p><strong>{invitation.eventTitle}</strong> için kabul edildin. Son yanıt tarihi: {formatTrDateTime(invitation.expiresAt)}.</p>
          <InvitationResponse token={token} />
        </>
      )}
    </PublicShell>
  );
}
