import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  readonly isConfigured = Boolean(process.env.DATABASE_URL);

  async onModuleInit(): Promise<void> {
    if (!this.isConfigured) return;
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.isConfigured) return;
    await this.$disconnect();
  }
}
