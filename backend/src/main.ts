import "reflect-metadata";
import { Logger, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { WsAdapter } from "@nestjs/platform-ws";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";

export function configureApp(app: import("@nestjs/common").INestApplication) {
  const config = app.get(ConfigService);
  const rawCors =
    config.get<string>("CORS_ORIGIN") ?? "http://localhost:5173";
  const configuredOrigins = rawCors
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const isProduction =
    (config.get<string>("NODE_ENV") ?? "development") === "production";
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

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "same-site" },
    }),
  );
  app.useWebSocketAdapter(new WsAdapter(app));
  app.use(cookieParser());
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-CSRF-Token"],
  });

  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ["log", "warn", "error"],
  });
  configureApp(app);

  const config = app.get(ConfigService);
  const port = Number(config.get<string>("PORT") ?? "4000");
  await app.listen(port);
  Logger.log(
    JSON.stringify({
      type: "server_started",
      port,
      prefix: "/api/v1",
    }),
    "Bootstrap",
  );
}

if (require.main === module) {
  void bootstrap();
}
