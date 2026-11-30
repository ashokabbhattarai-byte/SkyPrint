import { Module } from "@nestjs/common";
import { AuthController } from "./auth/auth.controller";
import { AuthService } from "./auth/auth.service";
import { AdminAuthGuard } from "./auth/admin-auth.guard";
import { RolesGuard } from "./auth/roles.guard";
import { CmsController } from "./cms/cms.controller";
import { CmsService } from "./cms/cms.service";
import { HealthController } from "./health/health.controller";
import { MediaController } from "./media/media.controller";
import { MediaService } from "./media/media.service";
import { PrismaService } from "./prisma/prisma.service";

@Module({
  controllers: [AuthController, CmsController, MediaController, HealthController],
  providers: [
    AuthService,
    AdminAuthGuard,
    RolesGuard,
    PrismaService,
    CmsService,
    MediaService,
  ],
})
export class AppModule {}
