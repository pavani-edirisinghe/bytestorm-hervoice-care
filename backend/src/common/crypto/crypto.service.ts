import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import * as crypto from "node:crypto";

@Injectable()
export class CryptoService {
  private readonly sessionSecret: string;
  private readonly encryptionKey: Buffer;

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {
    this.sessionSecret =
      this.configService?.get<string>("SESSION_SECRET") ??
      process.env.SESSION_SECRET ??
      "fallback-dev-only-secret-change-in-prod-32";
    const masterHex =
      this.configService?.get<string>("ENCRYPTION_MASTER_KEY") ??
      process.env.ENCRYPTION_MASTER_KEY ??
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    const rawKey = Buffer.from(masterHex, "hex");
    if (rawKey.length !== 32) {
      this.encryptionKey = crypto
        .createHash("sha256")
        .update(masterHex)
        .digest();
    } else {
      this.encryptionKey = rawKey;
    }
  }

  async hashPassword(plain: string): Promise<string> {
    return argon2.hash(plain, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });
  }

  async verifyPassword(hash: string, plain: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, plain);
    } catch {
      return false;
    }
  }

  generateOpaqueToken(bytes = 32): string {
    return crypto.randomBytes(bytes).toString("base64url");
  }

  generateSixDigitCode(): string {
    return crypto.randomInt(100000, 1000000).toString();
  }

  hmacHash(value: string): string {
    return crypto
      .createHmac("sha256", this.sessionSecret)
      .update(value)
      .digest("hex");
  }

  timingSafeEqualHex(a: string, b: string): boolean {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  encryptAtRest(plaintext: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", this.encryptionKey, iv);
    const encrypted = Buffer.concat([
      cipher.update(plaintext, "utf8"),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();
    return `v1:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
  }

  decryptAtRest(payload: string): string {
    const parts = payload.split(":");
    if (parts.length !== 4 || parts[0] !== "v1") {
      throw new Error("Unsupported encrypted payload format");
    }
    const [, ivB64, tagB64, dataB64] = parts;
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      this.encryptionKey,
      Buffer.from(ivB64, "base64"),
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  }
}
