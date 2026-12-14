"use client";

import { useState } from "react";
import { Button, ButtonLink, StateMessage } from "@/ui";
import { respondInvitation, type RespondResult } from "./actions";

/** Yanıt geri alınamaz; sunucu onayı gelmeden başarı gösterilmez. */
export function InvitationResponse({ token }: { token: string }) {
  const [pending, setPending] = useState<"confirm" | "decline" | null>(null);
  const [result, setResult] = useState<RespondResult | null>(null);

  async function respond(response: "confirm" | "decline") {
    if (pending) return;
    setPending(response); setResult(null);
    const r = await respondInvitation(token, response).catch(
      (): RespondResult => ({ ok: false, message: "İşlem tamamlanmadı. Yanıtın kaydedilmiş sayılmıyor. Tekrar dene." }),
    );
    setPending(null);
    setResult(r);
  }

  if (result?.ok) {
    return result.response === "confirm"
      ? <StateMessage kind="empty" title="Katılımın onaylandı." action={<ButtonLink href="/giris" variant="primary">Giriş yap</ButtonLink>}>Katılımcı alanına giriş yaparak ulaşabilirsin.</StateMessage>
      : <StateMessage kind="empty" title="Katılımdan vazgeçtiğin kaydedildi.">Kontenjan başka bir adaya açılacak.</StateMessage>;
  }

  return (
    <>
      <p>Yanıtın kaydedildikten sonra değiştirilemez.</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Button variant="primary" loading={pending === "confirm"} onClick={() => void respond("confirm")}>Katılımımı onayla</Button>
        <Button variant="danger" loading={pending === "decline"} onClick={() => void respond("decline")}>Katılmayacağım</Button>
      </div>
      {result && !result.ok && <p role="alert">{result.message}</p>}
    </>
  );
}
