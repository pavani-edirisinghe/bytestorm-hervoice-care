import { Controller, Get, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AdminModule } from "./admin/admin.module";
import { AuditModule } from "./audit/audit.module";
import { AuthModule } from "./auth/auth.module";
import { CryptoModule } from "./common/crypto/crypto.module";
import { ConsultationsModule } from "./consultations/consultations.module";
import { DoctorsModule } from "./doctors/doctors.module";
import { MailModule } from "./mail/mail.module";
import { PatientsModule } from "./patients/patients.module";
import { PrismaModule } from "./prisma/prisma.module";

@Controller("health")
class HealthController {
  @Get()
  check() {
    return {
      status: "ok",
      service: "hervoice-care-backend",
      phase: "1-auth-db-foundation",
      timestamp: new Date().toISOString(),
    };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60000,
        limit: 120,
      },
    ]),
    PrismaModule,
    CryptoModule,
    MailModule,
    AuditModule,
    AuthModule,
    AdminModule,
    PatientsModule,
    DoctorsModule,
    ConsultationsModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
