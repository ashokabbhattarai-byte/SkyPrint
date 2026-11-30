import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import * as crypto from "node:crypto";
import type {
  AdminAccountSummary,
  AdminRole,
  AdminUser,
} from "@skyprint/shared";
import { PrismaService } from "../prisma/prisma.service";

export const ADMIN_COOKIE_NAME = "skyprint_admin_token";
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

interface TokenPayload {
  id?: string;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

@Injectable()
export class AuthService {
  private readonly secret =
    process.env.AUTH_SECRET || "skyprint-birtamode-dev-secret-change-in-prod";

  private readonly defaultOwnerEmail = (
    process.env.ADMIN_EMAIL || "admin@skyprint.com.np"
  ).toLowerCase();

  private readonly defaultOwnerPassword =
    process.env.ADMIN_PASSWORD || "SkyPrint@2026";

  private readonly loginAttempts = new Map<
    string,
    { count: number; resetAt: number }
  >();
  private readonly maxFailedAttempts = 8;
  private readonly lockWindowMs = 15 * 60 * 1000;

  constructor(private readonly prisma: PrismaService) {}

  private assertNotRateLimited(key: string) {
    const entry = this.loginAttempts.get(key);
    if (!entry) return;
    if (Date.now() > entry.resetAt) {
      this.loginAttempts.delete(key);
      return;
    }
    if (entry.count >= this.maxFailedAttempts) {
      throw new HttpException(
        "Too many failed sign-in attempts. Please try again in 15 minutes.",
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
  }

  private recordFailedAttempt(key: string) {
    const now = Date.now();
    const existing = this.loginAttempts.get(key);
    if (!existing || now > existing.resetAt) {
      this.loginAttempts.set(key, {
        count: 1,
        resetAt: now + this.lockWindowMs,
      });
    } else {
      existing.count += 1;
    }
  }

  async resolveActiveUser(tokenUser: AdminUser): Promise<AdminUser | null> {
    await this.ensureSeededOwner();
    const account = await this.prisma.adminAccount.findUnique({
      where: { email: tokenUser.email.toLowerCase() },
      select: { id: true, email: true, name: true, role: true, isActive: true },
    });
    if (!account || !account.isActive) return null;
    return {
      id: account.id,
      email: account.email,
      name: account.name,
      role: (account.role as AdminRole) || "Editor",
    };
  }

  private hashPassword(password: string, salt?: string) {
    const nextSalt = salt ?? crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, nextSalt, 64).toString("hex");
    return { salt: nextSalt, hash };
  }

  private verifyPassword(password: string, salt: string, expectedHex: string) {
    const candidate = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (candidate.length !== expected.length) return false;
    return crypto.timingSafeEqual(candidate, expected);
  }

  private async ensureSeededOwner() {
    const count = await this.prisma.adminAccount.count();
    if (count > 0) return;

    const { salt, hash } = this.hashPassword(this.defaultOwnerPassword);
    await this.prisma.adminAccount.create({
      data: {
        email: this.defaultOwnerEmail,
        name: "Sky Print Owner",
        role: "Owner",
        passwordHash: hash,
        passwordSalt: salt,
        isActive: true,
      },
    });
  }

  private toSummary(row: {
    id: string;
    email: string;
    name: string;
    role: string;
    isActive: boolean;
    lastLoginAt: Date | null;
    createdAt: Date;
  }): AdminAccountSummary {
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      role: (row.role as AdminRole) || "Editor",
      isActive: row.isActive,
      lastLoginAt: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
  }

  private assertManagerAccess(actor: AdminUser | undefined) {
    if (!actor || (actor.role !== "Owner" && actor.role !== "Admin")) {
      throw new ForbiddenException(
        "Only Owner or Admin accounts can manage team users."
      );
    }
  }

  async validateCredentials(
    email: string,
    password: string,
    clientIp = "unknown"
  ): Promise<AdminUser> {
    await this.ensureSeededOwner();

    const normalizedEmail = email.trim().toLowerCase();
    const rateKey = `${clientIp}:${normalizedEmail}`;
    this.assertNotRateLimited(rateKey);

    const account = await this.prisma.adminAccount.findUnique({
      where: { email: normalizedEmail },
    });

    if (
      !account ||
      !this.verifyPassword(password, account.passwordSalt, account.passwordHash)
    ) {
      this.recordFailedAttempt(rateKey);
      throw new UnauthorizedException("Invalid email or password.");
    }

    if (!account.isActive) {
      throw new UnauthorizedException(
        "This account is currently disabled. Contact your administrator."
      );
    }

    this.loginAttempts.delete(rateKey);

    await this.prisma.adminAccount.update({
      where: { id: account.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      id: account.id,
      email: account.email,
      name: account.name,
      role: (account.role as AdminRole) || "Editor",
    };
  }

  signToken(user: AdminUser): string {
    const payload: TokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      exp: Date.now() + TOKEN_TTL_MS,
    };
    const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const sig = crypto
      .createHmac("sha256", this.secret)
      .update(encoded)
      .digest("base64url");
    return `${encoded}.${sig}`;
  }

  verifyToken(token: string | undefined): AdminUser | null {
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;

    const expectedSig = crypto
      .createHmac("sha256", this.secret)
      .update(encoded)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }

    try {
      const payload = JSON.parse(
        Buffer.from(encoded, "base64url").toString("utf-8")
      ) as TokenPayload;
      if (!payload.exp || payload.exp < Date.now()) {
        return null;
      }
      return {
        id: payload.id,
        email: payload.email,
        name: payload.name,
        role: payload.role,
      };
    } catch {
      return null;
    }
  }

  async listUsers(): Promise<AdminAccountSummary[]> {
    await this.ensureSeededOwner();
    const rows = await this.prisma.adminAccount.findMany({
      orderBy: [{ createdAt: "asc" }],
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
    return rows.map((r) => this.toSummary(r));
  }

  async createUser(
    actor: AdminUser | undefined,
    input: { email: string; name: string; password: string; role?: AdminRole }
  ): Promise<AdminAccountSummary> {
    this.assertManagerAccess(actor);
    await this.ensureSeededOwner();

    const email = input.email.trim().toLowerCase();
    const role: AdminRole = input.role ?? "Editor";

    if (role === "Owner" && actor?.role !== "Owner") {
      throw new ForbiddenException("Only an Owner can create another Owner.");
    }

    const existing = await this.prisma.adminAccount.findUnique({
      where: { email },
    });
    if (existing) {
      throw new ConflictException("An account with this email already exists.");
    }

    const { salt, hash } = this.hashPassword(input.password);
    const created = await this.prisma.adminAccount.create({
      data: {
        email,
        name: input.name.trim(),
        role,
        passwordHash: hash,
        passwordSalt: salt,
        isActive: true,
      },
    });

    return this.toSummary(created);
  }

  async updateUser(
    actor: AdminUser | undefined,
    id: string,
    input: {
      name?: string;
      role?: AdminRole;
      isActive?: boolean;
      password?: string;
    }
  ): Promise<AdminAccountSummary> {
    this.assertManagerAccess(actor);

    const target = await this.prisma.adminAccount.findUnique({ where: { id } });
    if (!target) {
      throw new NotFoundException("User account not found.");
    }

    if (actor?.email === target.email && input.isActive === false) {
      throw new BadRequestException("You cannot disable your own account.");
    }

    if (
      (input.role === "Owner" || target.role === "Owner") &&
      actor?.role !== "Owner"
    ) {
      throw new ForbiddenException("Only an Owner can modify an Owner role.");
    }

    const demotingOwner =
      target.role === "Owner" &&
      ((input.role && input.role !== "Owner") || input.isActive === false);

    if (demotingOwner) {
      const activeOwners = await this.prisma.adminAccount.count({
        where: { role: "Owner", isActive: true },
      });
      if (activeOwners <= 1) {
        throw new BadRequestException(
          "At least one active Owner account is required."
        );
      }
    }

    const data: {
      name?: string;
      role?: string;
      isActive?: boolean;
      passwordHash?: string;
      passwordSalt?: string;
    } = {};

    if (input.name !== undefined) data.name = input.name.trim();
    if (input.role !== undefined) data.role = input.role;
    if (input.isActive !== undefined) data.isActive = input.isActive;
    if (input.password && input.password.trim().length > 0) {
      const { salt, hash } = this.hashPassword(input.password);
      data.passwordSalt = salt;
      data.passwordHash = hash;
    }

    const updated = await this.prisma.adminAccount.update({
      where: { id },
      data,
    });

    return this.toSummary(updated);
  }

  async deleteUser(
    actor: AdminUser | undefined,
    id: string
  ): Promise<{ ok: true }> {
    this.assertManagerAccess(actor);

    const target = await this.prisma.adminAccount.findUnique({ where: { id } });
    if (!target) {
      throw new NotFoundException("User account not found.");
    }

    if (actor?.email === target.email) {
      throw new BadRequestException("You cannot delete your own account.");
    }

    if (target.role === "Owner") {
      if (actor?.role !== "Owner") {
        throw new ForbiddenException("Only an Owner can remove an Owner.");
      }
      const ownersCount = await this.prisma.adminAccount.count({
        where: { role: "Owner", isActive: true },
      });
      if (ownersCount <= 1) {
        throw new BadRequestException(
          "Cannot delete the last active Owner account."
        );
      }
    }

    await this.prisma.adminAccount.delete({ where: { id } });
    return { ok: true };
  }
}
