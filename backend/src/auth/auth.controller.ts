import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { UserRole } from "@prisma/client";
import type { Request, Response } from "express";
import {
  CurrentUser,
  type AuthenticatedPrincipal,
} from "../common/decorators/auth-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { CsrfGuard } from "../common/guards/csrf.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import {
  CSRF_COOKIE_NAME,
  SessionAuthGuard,
} from "../common/guards/session-auth.guard";
import { AuthService } from "./auth.service";
import {
  AcceptDoctorInviteDto,
  CreateDoctorInvitationDto,
  LoginDto,
  PatientRegisterDto,
  VerifyPatientAccountDto,
} from "./dto/auth.dto";

@Controller("auth")
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: PatientRegisterDto,
    }),
  )
  @Post("patient/register")
  async registerPatient(
    @Body() dto: PatientRegisterDto,
    @Req() req: Request,
  ) {
    return this.authService.registerPatient(dto, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: VerifyPatientAccountDto,
    }),
  )
  @HttpCode(HttpStatus.OK)
  @Post("patient/verify")
  async verifyPatient(
    @Body() dto: VerifyPatientAccountDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.verifyPatientAccount(dto, res, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: LoginDto,
    }),
  )
  @HttpCode(HttpStatus.OK)
  @Post("patient/login")
  async loginPatient(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.loginPatient(dto, res, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: LoginDto,
    }),
  )
  @HttpCode(HttpStatus.OK)
  @Post("doctor/login")
  async loginDoctor(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.loginDoctor(dto, res, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: LoginDto,
    }),
  )
  @HttpCode(HttpStatus.OK)
  @Post("admin/login")
  async loginClinicAdmin(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.loginClinicAdmin(dto, res, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }

  @UseGuards(SessionAuthGuard, RolesGuard, CsrfGuard)
  @Roles(UserRole.CLINIC_ADMIN)
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: CreateDoctorInvitationDto,
    }),
  )
  @Post("doctor/invitations")
  async inviteDoctor(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Body() dto: CreateDoctorInvitationDto,
    @Req() req: Request,
  ) {
    return this.authService.createDoctorInvitation(user, dto, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }

  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Get("doctor/invitation-preview")
  async previewDoctorInvite(@Query("token") token?: string) {
    return this.authService.previewDoctorInvitation(token ?? "");
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      expectedType: AcceptDoctorInviteDto,
    }),
  )
  @HttpCode(HttpStatus.OK)
  @Post("doctor/accept-invite")
  async acceptDoctorInvite(
    @Body() dto: AcceptDoctorInviteDto,
    @Req() req: Request,
  ) {
    return this.authService.acceptDoctorInvite(dto, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }

  @UseGuards(SessionAuthGuard)
  @Get("me")
  async me(@CurrentUser() user: AuthenticatedPrincipal, @Req() req: Request) {
    const csrfCookie = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;
    return this.authService.getSessionInfo(user, csrfCookie);
  }

  @UseGuards(SessionAuthGuard, CsrfGuard)
  @HttpCode(HttpStatus.OK)
  @Post("logout")
  async logout(
    @CurrentUser() user: AuthenticatedPrincipal,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.logout(user, res, {
      ipAddress: req.ip,
      userAgent: req.header("user-agent"),
    });
  }
}
