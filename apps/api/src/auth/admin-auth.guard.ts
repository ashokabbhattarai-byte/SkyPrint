import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import type { AdminUser } from "@skyprint/shared";
import { ADMIN_COOKIE_NAME, AuthService } from "./auth.service";

export interface AuthenticatedRequest extends Request {
  user?: AdminUser;
}

@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;
    const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME] as string | undefined;

    const tokenUser = this.authService.verifyToken(bearerToken || cookieToken);
    if (!tokenUser) {
      throw new UnauthorizedException("Admin authentication required.");
    }

    const liveUser = await this.authService.resolveActiveUser(tokenUser);
    if (!liveUser) {
      throw new UnauthorizedException(
        "Session is invalid or account has been disabled."
      );
    }

    req.user = liveUser;
    return true;
  }
}
