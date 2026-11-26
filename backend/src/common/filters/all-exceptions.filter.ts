import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Request, Response } from "express";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = "Internal server error";
    let reason: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === "string") {
        message = body;
      } else if (typeof body === "object" && body !== null) {
        if ("message" in body) {
          message = (body as { message: string | string[] }).message;
        }
        if (
          "reason" in body &&
          typeof (body as { reason?: unknown }).reason === "string"
        ) {
          reason = (body as { reason: string }).reason;
        }
      }
    }

    // Never log request bodies, headers, cookies, or sensitive medical payloads.
    this.logger.error(
      JSON.stringify({
        type: "http_error",
        method: request.method,
        path: request.path,
        status,
        errorName: exception instanceof Error ? exception.name : "UnknownError",
      }),
    );

    response.status(status).json({
      statusCode: status,
      error: HttpStatus[status] ?? "ERROR",
      message,
      ...(reason ? { reason } : {}),
      timestamp: new Date().toISOString(),
    });
  }
}
