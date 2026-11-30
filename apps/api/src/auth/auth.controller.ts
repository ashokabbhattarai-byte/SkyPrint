import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";
import type { Response } from "express";
import type { AdminRole } from "@skyprint/shared";
import { ADMIN_COOKIE_NAME, AuthService } from "./auth.service";
import {
  AdminAuthGuard,
  type AuthenticatedRequest,
} from "./admin-auth.guard";
import { Roles, RolesGuard } from "./roles.guard";

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsOptional()
  @IsIn(["Owner", "Admin", "Editor"])
  role?: AdminRole;
}

class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsIn(["Owner", "Admin", "Editor"])
  role?: AdminRole;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;
}

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response
  ) {
    const clientIp =
      (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ||
      req.ip ||
      "unknown";
    const user = await this.authService.validateCredentials(
      dto.email,
      dto.password,
      clientIp
    );
    const token = this.authService.signToken(user);

    res.cookie(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 8 * 60 * 60 * 1000,
    });

    return { user, token };
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(ADMIN_COOKIE_NAME, { path: "/" });
    return { ok: true };
  }

  @Get("me")
  @UseGuards(AdminAuthGuard)
  me(@Req() req: AuthenticatedRequest) {
    return { user: req.user };
  }

  @Get("users")
  @UseGuards(AdminAuthGuard, RolesGuard)
  @Roles("Owner", "Admin")
  listUsers() {
    return this.authService.listUsers();
  }

  @Post("users")
  @UseGuards(AdminAuthGuard, RolesGuard)
  @Roles("Owner", "Admin")
  createUser(@Req() req: AuthenticatedRequest, @Body() dto: CreateUserDto) {
    return this.authService.createUser(req.user, dto);
  }

  @Patch("users/:id")
  @UseGuards(AdminAuthGuard, RolesGuard)
  @Roles("Owner", "Admin")
  updateUser(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() dto: UpdateUserDto
  ) {
    return this.authService.updateUser(req.user, id, dto);
  }

  @Delete("users/:id")
  @UseGuards(AdminAuthGuard, RolesGuard)
  @Roles("Owner", "Admin")
  deleteUser(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.authService.deleteUser(req.user, id);
  }
}
