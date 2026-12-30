import "server-only";
import { createHash } from "node:crypto";
import { connectDB } from "./db";
import { RateLimit } from "@/models/RateLimit";
import { errorResponse } from "./apiResponse";

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

function hashKey(value: string): string {
  return createHash("sha256").update(value.toLowerCase()).digest("hex").slice(0, 32);
}

export async function consumeRateLimit(
  key: string,
  max: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  await connectDB();
  const now = Date.now();
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const limitId = `${key}:${windowStart}`;

  let count = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const doc = await RateLimit.findOneAndUpdate(
        { _id: limitId },
        {
          $inc: { count: 1 },
          $setOnInsert: { expiresAt: new Date(windowStart + windowMs * 2) },
        },
        { upsert: true, new: true }
      ).lean();
      count = doc.count;
      break;
    } catch (error) {
      if (attempt === 2 || (error as { code?: number }).code !== 11000) throw error;
    }
  }

  return {
    allowed: count <= max,
    retryAfterSeconds: Math.max(1, Math.ceil((windowStart + windowMs - now) / 1000)),
  };
}

export async function enforceRateLimit(
  request: Request,
  scope: string,
  options: { max: number; windowMs: number; subject?: string; subjectMax?: number }
): Promise<Response | null> {
  const ip = hashKey(clientIp(request));
  const checks = [{ key: `${scope}:ip:${ip}`, max: options.max }];
  if (options.subject) {
    checks.push({
      key: `${scope}:subject:${hashKey(options.subject)}`,
      max: options.subjectMax ?? options.max,
    });
  }

  for (const check of checks) {
    const { allowed, retryAfterSeconds } = await consumeRateLimit(
      check.key,
      check.max,
      options.windowMs
    );
    if (!allowed) {
      const response = errorResponse("Too many requests. Please try again later.", 429);
      response.headers.set("Retry-After", String(retryAfterSeconds));
      return response;
    }
  }
  return null;
}
