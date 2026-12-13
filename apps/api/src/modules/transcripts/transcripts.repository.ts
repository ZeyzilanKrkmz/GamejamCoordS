import { ConflictException, Inject, Injectable } from "@nestjs/common";
import { and, eq } from "drizzle-orm";
import { applications, auditLog, files } from "@baun/db";
import { DB, type Db } from "../../common/db.module";

export interface NewTranscript { id: string; storageKey: string; displayName: string; contentType: string; size: number; sha256: string }

@Injectable()
export class TranscriptsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Başvuru satırı kilitlenir; yeni dosya eskisinin yerine bağlanır (eski kayıt denetim için kalır). */
  async attach(eventId: string, userId: string, f: NewTranscript) {
    return this.db.transaction(async (tx) => {
      const [a] = await tx.select({ id: applications.id, status: applications.status }).from(applications).where(and(eq(applications.eventId, eventId), eq(applications.userId, userId))).for("update");
      if (!a) throw new ConflictException({ code: "application_required", message: "Önce başvuru taslağınızı kaydedin." });
      if (a.status !== "draft" && a.status !== "submitted") throw new ConflictException({ code: "final_decision", message: "Başvurunuz değerlendirildi; artık değiştirilemez." });
      await tx.insert(files).values({ ...f, eventId, ownerId: userId, purpose: "transcript" });
      await tx.update(applications).set({ transcriptFileId: f.id }).where(eq(applications.id, a.id));
      await tx.insert(auditLog).values({ actorId: userId, eventId, action: "file.upload", targetType: "file", targetId: f.id, meta: { purpose: "transcript", size: f.size } });
    });
  }

  /** Layer 2 (Policy): dosya, istenen etkinliğin, istenen başvurusuna bağlı olmalı. */
  async transcriptOf(eventId: string, by: { applicationId: string } | { userId: string }) {
    const where = "applicationId" in by ? and(eq(applications.id, by.applicationId), eq(applications.eventId, eventId)) : and(eq(applications.userId, by.userId), eq(applications.eventId, eventId));
    const [r] = await this.db.select({ applicationId: applications.id, f: files }).from(applications).innerJoin(files, eq(files.id, applications.transcriptFileId)).where(where);
    return r ?? null;
  }

  async auditView(eventId: string, actorId: string, applicationId: string, fileId: string) {
    await this.db.insert(auditLog).values({ actorId, eventId, action: "application.transcript.view", targetType: "application", targetId: applicationId, meta: { fileId } });
  }
}
