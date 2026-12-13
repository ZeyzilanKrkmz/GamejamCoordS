import { Body, ConflictException, Controller, Get, Header, HttpCode, Inject, NotFoundException, Param, Post, Put, Query, Req, UseGuards } from "@nestjs/common";
import { z } from "zod";
import { ConfirmHoursInput, CorrectionInput, PaymentInput, SetTariffInput } from "@baun/contracts";
import { EventAccessGuard, Roles } from "../../common/event-access.guard";
import type { AuthedRequest } from "../../common/session";
import { parse } from "../../common/zod";
import { PayrollRepository } from "./payroll.repository";

const uuid = (v: string, what: string) => { if (!z.uuid().safeParse(v).success) throw new NotFoundException(`${what} bulunamadı.`); return v; };

/** Hakediş: yazma yalnız organizatör; eğitmen/yardımcı yalnız KENDİ satırlarını okur (policy: user_id = me). */
@Controller("events/:slug")
@UseGuards(EventAccessGuard)
export class PayrollController {
  constructor(@Inject(PayrollRepository) private readonly repo: PayrollRepository) {}

  private writable(req: AuthedRequest) {
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
  }

  @Put("payroll/tariffs")
  @Roles("organizer")
  async setTariff(@Req() req: AuthedRequest, @Body() body: unknown) {
    this.writable(req);
    await this.repo.setTariff(req.eventAccess!.eventId, parse(SetTariffInput, body), req.user!.id);
    return { ok: true };
  }

  @Get("payroll/tariffs")
  @Header("Cache-Control", "private, no-store")
  @Roles("organizer")
  async tariffs(@Req() req: AuthedRequest) {
    return { tariffs: await this.repo.currentTariffs(req.eventAccess!.eventId) };
  }

  @Post("trainings/:id/hours")
  @HttpCode(201)
  @Roles("organizer")
  async confirm(@Req() req: AuthedRequest, @Param("id") id: string, @Body() body: unknown) {
    this.writable(req);
    const input = parse(ConfirmHoursInput, body);
    return this.repo.confirmHours(req.eventAccess!.eventId, uuid(id, "Eğitim"), input.userId, input.minutes, req.user!.id);
  }

  @Post("trainings/:id/hours/:userId/correction")
  @HttpCode(201)
  @Roles("organizer")
  async correct(@Req() req: AuthedRequest, @Param("id") id: string, @Param("userId") userId: string, @Body() body: unknown) {
    this.writable(req);
    return this.repo.correct(req.eventAccess!.eventId, uuid(id, "Eğitim"), uuid(userId, "Kişi"), parse(CorrectionInput, body), req.user!.id);
  }

  @Post("payroll/payments")
  @HttpCode(201)
  @Roles("organizer")
  async pay(@Req() req: AuthedRequest, @Body() body: unknown) {
    this.writable(req);
    return this.repo.pay(req.eventAccess!.eventId, parse(PaymentInput, body), req.user!.id);
  }

  @Get("payroll")
  @Header("Cache-Control", "private, no-store")
  @Roles("organizer")
  async all(@Req() req: AuthedRequest, @Query("userId") userId?: string) {
    const eventId = req.eventAccess!.eventId;
    const summary = await this.repo.summary(eventId, userId ? uuid(userId, "Kişi") : undefined);
    return { summary, entries: userId ? await this.repo.entries(eventId, userId) : undefined };
  }

  @Get("payroll/me")
  @Header("Cache-Control", "private, no-store")
  @Roles("trainer", "assistant_trainer")
  async mine(@Req() req: AuthedRequest) {
    const eventId = req.eventAccess!.eventId, me = req.user!.id;
    const [s] = await this.repo.summary(eventId, me);
    return { summary: s ?? { userId: me, name: "", accruedMinor: 0, paidMinor: 0, balanceMinor: 0 }, entries: await this.repo.entries(eventId, me) };
  }
}
