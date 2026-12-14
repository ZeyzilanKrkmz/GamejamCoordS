"use server";

import { InvitationResponseInput } from "@baun/contracts";
import { apiSend } from "@/lib/api";
import { hasApi, isOfflineDemo } from "@/lib/demo-mode";
import { INVITATION_TOKEN } from "./token";

export type RespondResult = { ok: true; response: "confirm" | "decline" } | { ok: false; message: string };

export async function respondInvitation(token: string, response: string): Promise<RespondResult> {
  const input = InvitationResponseInput.safeParse({ response });
  const failed: RespondResult = { ok: false, message: "İşlem tamamlanmadı. Yanıtın kaydedilmiş sayılmıyor. Tekrar dene." };
  if (isOfflineDemo() && input.success) return { ok: true, response: input.data.response };
  if (!hasApi() || !input.success || !INVITATION_TOKEN.test(token)) return failed;
  const res = await apiSend("POST", `/public/invitations/${token}/respond`, input.data);
  if (res.status === 200) return { ok: true, response: input.data.response };
  return res.status === 409 && res.body?.message ? { ok: false, message: res.body.message } : failed;
}
