import { Body, ConflictException, Controller, Get, HttpCode, Inject, NotFoundException, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { AssignRoleInput, CreateEventInput, type EventContext, type LobbyResponse } from "@baun/contracts";
import { AuthGuard, EventAccessGuard, Roles, SystemAdminGuard } from "../../common/event-access.guard";
import type { AuthedRequest } from "../../common/session";
import { parse } from "../../common/zod";
import { buildContext, lobbyGroup } from "./context";
import { EventsRepository } from "./events.repository";

@Controller()
export class EventsController {
  constructor(@Inject(EventsRepository) private readonly repo: EventsRepository) {}

  @Get("lobby")
  @UseGuards(AuthGuard)
  async lobby(@Req() req: AuthedRequest): Promise<LobbyResponse> {
    const [rows, now] = await Promise.all([this.repo.lobby(req.user!.id), this.repo.serverNow()]);
    return { events: rows.map((e) => ({ id: e.id, slug: e.slug, title: e.title, year: e.year, phase: e.phase, roles: e.roles as [typeof e.roles[number], ...typeof e.roles], group: lobbyGroup(e.phase, e.startsAt, now) })) };
  }

  @Post("events")
  @UseGuards(SystemAdminGuard)
  async create(@Req() req: AuthedRequest, @Body() body: unknown) {
    const row = await this.repo.createEvent(parse(CreateEventInput, body), req.user!.id);
    if (!row) throw new ConflictException("Bu kısa ad zaten kullanımda.");
    return { id: row.id, slug: row.slug };
  }

  @Get("events/:slug/context")
  @UseGuards(EventAccessGuard)
  context(@Req() req: AuthedRequest, @Query("rol") rol?: string): EventContext & { roleFallback: boolean } {
    return buildContext(req.eventAccess!, rol);
  }

  @Post("events/:slug/roles")
  @HttpCode(201)
  @UseGuards(EventAccessGuard)
  @Roles("organizer")
  async assign(@Req() req: AuthedRequest, @Param("slug") _slug: string, @Body() body: unknown) {
    const input = parse(AssignRoleInput, body);
    if (req.eventAccess!.phase === "archive") throw new ConflictException("Arşivlenmiş etkinlik salt okunurdur.");
    const created = await this.repo.assignRole(req.eventAccess!.eventId, input.userId, input.role, req.user!.id);
    if (!created) throw new ConflictException("Bu rol zaten atanmış.");
    return { ok: true };
  }
}
