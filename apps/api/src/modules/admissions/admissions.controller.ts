import { Body, ConflictException, Controller, Get, Header, HttpCode, Inject, NotFoundException, Param, Post, Put, Req, UseGuards } from "@nestjs/common";
import { z } from "zod";
import type { Request } from "express";
import { RateLimiter } from "../../common/rate-limit";
import { DecisionInput, EventSettingsInput, InvitationResponseInput, ScoreInput, ScoringCriteriaInput } from "@baun/contracts";
import { EventAccessGuard, Roles } from "../../common/event-access.guard";
import type { AuthedRequest } from "../../common/session";
import { parse } from "../../common/zod";
import { AdmissionsRepository } from "./admissions.repository";

const uuid = (v: string) => { if (!z.uuid().safeParse(v).success) throw new NotFoundException("Başvuru bulunamadı."); return v; };

/** Seçim ve kabul: yalnız organizatör (yetki matrisi: aday puanla / kabul-ret-yedek). */
@Controller("events/:slug")
@UseGuards(EventAccessGuard)
@Roles("organizer")
export class AdmissionsController {
  constructor(@Inject(AdmissionsRepository) private readonly repo: AdmissionsRepository) {}

  @Put("settings")
  async settings(@Req() req: AuthedRequest, @Body() body: unknown) {
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
    await this.repo.setSettings(req.eventAccess!.eventId, parse(EventSettingsInput, body), req.user!.id);
    return { ok: true };
  }

  @Get("selection")
  @Header("Cache-Control", "private, no-store")
  async selection(@Req() req: AuthedRequest) {
    return this.repo.selection(req.eventAccess!.eventId, req.user!.id);
  }

  @Put("criteria")
  async criteria(@Req() req: AuthedRequest, @Body() body: unknown) {
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
    await this.repo.setCriteria(req.eventAccess!.eventId, parse(ScoringCriteriaInput, body).criteria, req.user!.id);
    return { ok: true };
  }

  @Put("applications/:id/score")
  async score(@Req() req: AuthedRequest, @Param("id") id: string, @Body() body: unknown) {
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
    await this.repo.score(req.eventAccess!.eventId, uuid(id), req.user!.id, parse(ScoreInput, body));
    return { ok: true };
  }

  @Get("ranking")
  @Header("Cache-Control", "private, no-store")
  async ranking(@Req() req: AuthedRequest) {
    return { ranking: await this.repo.ranking(req.eventAccess!.eventId) };
  }

  @Post("applications/:id/decision")
  @HttpCode(200)
  async decide(@Req() req: AuthedRequest, @Param("id") id: string, @Body() body: unknown) {
    const input = parse(DecisionInput, body);
    return this.repo.decide(req.eventAccess!.eventId, uuid(id), input.decision, req.user!.id, input.reason);
  }
}

/** Aday tarafı: belirteç sahibi oturumsuz yanıt verebilir (belirteç doğrulanmış e-postaya gider). */
@Controller("public/invitations")
export class InvitationsController {
  constructor(@Inject(AdmissionsRepository) private readonly repo: AdmissionsRepository, @Inject(RateLimiter) private readonly limiter: RateLimiter) {}

  private async lookup(req: Request, token: string) {
    await this.limiter.hit(`invite:${req.ip}`, 3600, Number(process.env.INVITE_RATE_MAX ?? 60));
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new NotFoundException("Davet bulunamadı.");
    return token;
  }

  @Get(":token")
  @Header("Cache-Control", "private, no-store")
  async preview(@Req() req: Request, @Param("token") raw: string) {
    const inv = await this.repo.previewInvitation(await this.lookup(req, raw));
    if (!inv) throw new NotFoundException("Davet bulunamadı.");
    const state = inv.usedAt ? "used" : inv.expired ? "expired" : "open";
    return { eventTitle: inv.title, state, expiresAt: inv.expiresAt.toISOString(), response: inv.response };
  }

  @Post(":token/respond")
  @HttpCode(200)
  async respond(@Req() req: Request, @Param("token") raw: string, @Body() body: unknown) {
    const token = await this.lookup(req, raw);
    const r = await this.repo.respond(token, parse(InvitationResponseInput, body).response);
    if (r) return r;
    // Belirteç tüketilemedi: gerekçeyi (kullanılmış / süresi dolmuş) açıkça söyle.
    const inv = await this.repo.previewInvitation(token);
    if (!inv) throw new NotFoundException("Davet bulunamadı.");
    throw new ConflictException(inv.usedAt ? { code: "invitation_used", message: "Bu davet daha önce yanıtlandı." } : { code: "invitation_expired", message: "Davetin süresi doldu." });
  }
}
