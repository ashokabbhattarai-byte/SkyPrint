import "dotenv/config";
import "reflect-metadata";
import type { Request, Response } from "express";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { PrismaService } from "./prisma/prisma.service";

const ALLOWED_LOCAL_PATTERNS = [
  /^https?:\/\/localhost(:\d+)?$/,
  /^https?:\/\/127\.0\.0\.1(:\d+)?$/,
  /^https?:\/\/192\.168\.\d+\.\d+(:\d+)?$/,
  /^https?:\/\/[a-z0-9-]+\.ngrok(-free)?\.(dev|app|io)$/,
];

/** Site origins allowed even when CORS_ORIGIN is empty/missing. */
const DEFAULT_ALLOWED_ORIGINS = [
  "https://sky-print-omega.vercel.app",
  "https://sky-print.de",
  "https://skyscan.de",
  "https://skyprin.tech",
];

/**
 * Turns an origin entry into a matcher. Entries may be exact
 * ("https://a.example") or contain "*" wildcards ("https://*.vercel.app").
 */
function compileOrigin(entry: string): (origin: string) => boolean {
  if (entry.includes("*")) {
    const source = entry
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*");
    const pattern = new RegExp(`^${source}$`);
    return (origin) => pattern.test(origin);
  }
  return (origin) => origin === entry;
}

function buildOriginMatchers(): ((origin: string) => boolean)[] {
  const fromEnv = (process.env.CORS_ORIGIN ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  return [...DEFAULT_ALLOWED_ORIGINS, ...fromEnv].map(compileOrigin);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.use(cookieParser());
  app.setGlobalPrefix("api");

  // `/health` is only reachable at the root (uptime checks, Vercel checks);
  // every other route lives behind the `api` prefix.
  const prisma = app.get(PrismaService);
  app.use("/health", async (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        ok: true,
        service: "skyprint-api",
        database: "up",
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({
        ok: false,
        service: "skyprint-api",
        database: "down",
        timestamp: new Date().toISOString(),
      });
    }
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  const isOriginAllowed = (origin: string | undefined): boolean => {
    // No Origin header: same-origin, curl, server-to-server probes.
    if (!origin) return true;
    if (ALLOWED_LOCAL_PATTERNS.some((re) => re.test(origin))) return true;
    return buildOriginMatchers().some((matches) => matches(origin));
  };

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void
    ) => {
      // Never throw: a thrown error turns a blocked preflight into a 500.
      // Denied origins simply get no CORS headers, and the browser blocks them.
      callback(null, isOriginAllowed(origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "X-Requested-With",
    ],
  });


  const port = Number(process.env.PORT ?? 5000);
  await app.listen(port, "0.0.0.0");
}

bootstrap();
