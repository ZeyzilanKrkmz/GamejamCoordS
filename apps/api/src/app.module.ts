import { Module } from "@nestjs/common";
import { APP_FILTER } from "@nestjs/core";
import { DbModule } from "./common/db.module";
import { ApiExceptionFilter } from "./common/errors";
import { AuthGuard, EVENT_ACCESS_REPO, EventAccessGuard, SystemAdminGuard } from "./common/event-access.guard";
import { AuthModule } from "./common/auth.module";
import { EventsController } from "./modules/events/events.controller";
import { EventsRepository } from "./modules/events/events.repository";
import { AuditController } from "./modules/events/audit.controller";
import { ThemesController } from "./modules/events/themes.controller";
import { ThemesRepository } from "./modules/events/themes.repository";
import { ApplicationsController } from "./modules/applications/applications.controller";
import { ApplicationsRepository } from "./modules/applications/applications.repository";
import { AdmissionsController, InvitationsController } from "./modules/admissions/admissions.controller";
import { AdmissionsRepository } from "./modules/admissions/admissions.repository";
import { RateLimiter } from "./common/rate-limit";
import { StorageModule } from "./common/storage.module";
import { TranscriptsController } from "./modules/transcripts/transcripts.controller";
import { TranscriptsRepository } from "./modules/transcripts/transcripts.repository";
import { CampController } from "./modules/attendance/camp.controller";
import { CampRepository } from "./modules/attendance/camp.repository";
import { PayrollController } from "./modules/payroll/payroll.controller";
import { PayrollRepository } from "./modules/payroll/payroll.repository";
import { HealthController } from "./modules/health/health.controller";

@Module({
  imports: [DbModule, AuthModule, StorageModule],
  controllers: [HealthController, EventsController, ThemesController, AuditController, ApplicationsController, AdmissionsController, InvitationsController, TranscriptsController, CampController, PayrollController],
  providers: [
    RateLimiter, EventsRepository, ThemesRepository, ApplicationsRepository, AdmissionsRepository, TranscriptsRepository, CampRepository, PayrollRepository,
    { provide: EVENT_ACCESS_REPO, useExisting: EventsRepository },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
    EventAccessGuard, AuthGuard, SystemAdminGuard,
  ],
})
export class AppModule {}
