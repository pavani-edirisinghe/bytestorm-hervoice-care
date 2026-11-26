import { Module } from "@nestjs/common";
import { ConsultationsController } from "./consultations.controller";
import { ConsultationsGateway } from "./consultations.gateway";
import { ConsultationsService } from "./consultations.service";

@Module({
  controllers: [ConsultationsController],
  providers: [ConsultationsService, ConsultationsGateway],
  exports: [ConsultationsService, ConsultationsGateway],
})
export class ConsultationsModule {}
