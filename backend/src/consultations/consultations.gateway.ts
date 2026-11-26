import { Inject, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
} from "@nestjs/websockets";
import type { IncomingMessage } from "http";
import type { WebSocket } from "ws";
import { AuditService } from "../audit/audit.module";
import { CryptoService } from "../common/crypto/crypto.service";
import { SESSION_COOKIE_NAME } from "../common/guards/session-auth.guard";
import { PrismaService } from "../prisma/prisma.service";

interface AuthenticatedWsMeta {
  userId: string;
  role: string;
  appointmentId: string;
}

function parseCookiesHeader(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}

@WebSocketGateway({ path: "/ws/consultations" })
export class ConsultationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(ConsultationsGateway.name);
  private readonly rooms = new Map<string, Set<WebSocket>>();
  private readonly clientMeta = new WeakMap<WebSocket, AuthenticatedWsMeta>();

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(CryptoService) private readonly crypto: CryptoService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  async handleConnection(client: WebSocket, req: IncomingMessage) {
    const originHeader = req.headers.origin;
    const configuredOrigins = (
      this.config.get<string>("CORS_ORIGIN") ?? "http://localhost:5173"
    )
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const isProduction =
      (this.config.get<string>("NODE_ENV") ?? "development") === "production";
    const allowedOrigins = isProduction
      ? configuredOrigins
      : Array.from(
          new Set([
            ...configuredOrigins,
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost",
            "https://localhost",
            "capacitor://localhost",
          ]),
        );

    if (
      originHeader &&
      allowedOrigins.length > 0 &&
      !allowedOrigins.includes(originHeader)
    ) {
      await this.audit.record({
        action: "WS_ORIGIN_DENIED",
        resourceType: "CONSULTATION_WS",
        outcome: "DENIED",
      });
      client.close(4003, "Forbidden origin");
      return;
    }

    const parsedUrl = new URL(req.url ?? "/ws/consultations", "http://localhost");
    const appointmentId = parsedUrl.searchParams.get("appointmentId")?.trim() ?? "";

    const cookies = parseCookiesHeader(req.headers.cookie);
    const rawSessionToken = cookies[SESSION_COOKIE_NAME];
    if (!rawSessionToken || !appointmentId) {
      await this.audit.record({
        action: "WS_AUTH_MISSING",
        resourceType: "CONSULTATION_WS",
        resourceId: appointmentId || undefined,
        outcome: "DENIED",
      });
      client.close(4001, "Unauthorized");
      return;
    }

    const tokenHash = this.crypto.hmacHash(rawSessionToken);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            patientProfile: { select: { id: true } },
            doctorProfile: { select: { id: true } },
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt.getTime() <= Date.now() ||
      session.user.status !== "ACTIVE"
    ) {
      await this.audit.record({
        action: "WS_SESSION_INVALID",
        resourceType: "CONSULTATION_WS",
        resourceId: appointmentId,
        outcome: "DENIED",
      });
      client.close(4001, "Session invalid or expired");
      return;
    }

    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
      select: {
        id: true,
        patientId: true,
        doctorId: true,
        clinicId: true,
        status: true,
      },
    });

    if (!appointment) {
      client.close(4004, "Appointment not found");
      return;
    }

    if (
      appointment.status === "COMPLETED" ||
      appointment.status === "CANCELLED"
    ) {
      client.close(4000, "Consultation session ended");
      return;
    }

    let authorized = false;
    if (session.user.role === "PATIENT") {
      authorized = Boolean(
        session.user.patientProfile?.id &&
          appointment.patientId === session.user.patientProfile.id,
      );
    } else if (session.user.role === "DOCTOR" && session.user.doctorProfile?.id) {
      if (appointment.doctorId === session.user.doctorProfile.id) {
        const membership = await this.prisma.clinicMembership.findFirst({
          where: {
            doctorId: session.user.doctorProfile.id,
            clinicId: appointment.clinicId,
            isActive: true,
          },
          select: { id: true },
        });
        authorized = Boolean(membership);
      }
    }

    if (!authorized) {
      await this.audit.record({
        actorUserId: session.user.id,
        actorRole: session.user.role,
        action: "WS_APPOINTMENT_FORBIDDEN",
        resourceType: "APPOINTMENT",
        resourceId: appointment.id,
        clinicId: appointment.clinicId,
        outcome: "DENIED",
      });
      client.close(4003, "Forbidden appointment channel");
      return;
    }

    let room = this.rooms.get(appointment.id);
    if (!room) {
      room = new Set<WebSocket>();
      this.rooms.set(appointment.id, room);
    }
    room.add(client);
    this.clientMeta.set(client, {
      userId: session.user.id,
      role: session.user.role,
      appointmentId: appointment.id,
    });

    client.send(
      JSON.stringify({
        type: "ws.ready",
        appointmentId: appointment.id,
        timestamp: new Date().toISOString(),
      }),
    );

    await this.audit.record({
      actorUserId: session.user.id,
      actorRole: session.user.role,
      action: "WS_CONNECTED",
      resourceType: "APPOINTMENT",
      resourceId: appointment.id,
      clinicId: appointment.clinicId,
      outcome: "SUCCESS",
    });
  }

  handleDisconnect(client: WebSocket) {
    const meta = this.clientMeta.get(client);
    if (!meta) return;
    const room = this.rooms.get(meta.appointmentId);
    if (room) {
      room.delete(client);
      if (room.size === 0) {
        this.rooms.delete(meta.appointmentId);
      }
    }
    this.clientMeta.delete(client);
  }

  emitToAppointment(appointmentId: string, type: string, payload: unknown) {
    const room = this.rooms.get(appointmentId);
    if (!room || room.size === 0) return;

    const frame = JSON.stringify({
      type,
      appointmentId,
      payload,
      timestamp: new Date().toISOString(),
    });

    for (const sock of room) {
      if (sock.readyState === sock.OPEN) {
        try {
          sock.send(frame);
        } catch (err) {
          this.logger.warn(
            `WS send failed for appointment ${appointmentId}: ${String(err)}`,
          );
        }
      }
    }
  }

  closeAppointmentRoom(appointmentId: string) {
    const room = this.rooms.get(appointmentId);
    if (!room) return;

    const frame = JSON.stringify({
      type: "session.closed",
      appointmentId,
      timestamp: new Date().toISOString(),
    });

    for (const sock of [...room]) {
      try {
        if (sock.readyState === sock.OPEN) {
          sock.send(frame);
        }
        sock.close(4000, "Consultation session ended");
      } catch {
        // Ignore already-closing sockets cleanly
      }
    }
    this.rooms.delete(appointmentId);
  }
}
