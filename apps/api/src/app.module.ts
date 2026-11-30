import { Module } from "@nestjs/common";
import { AuthController } from "./auth/auth.controller";
import { AuthService } from "./auth/auth.service";
import { AdminAuthGuard } from "./auth/admin-auth.guard";
import { RolesGuard } from "./auth/roles.guard";
import { CmsController } from "./cms/cms.controller";
import { CmsService } from "./cms/cms.service";
import { PrismaService } from "./prisma/prisma.service";

@Module({
  controllers: [AuthController, CmsController],
  providers: [AuthService, AdminAuthGuard, RolesGuard, PrismaService, CmsService],
})
export class AppModule {}
