import "server-only";
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { cookies, headers } from "next/headers";
import { connectDB } from "./db";
import { Session } from "@/models/Session";
import { User } from "@/models/User";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  getAuthSecret,
  sessionCookieOptions,
  signSessionToken,
  verifySessionToken,
} from "./authConfig";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "customer" | "admin";
};

export type SessionMeta = {
  ip?: string;
  userAgent?: string;
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function getRequestMeta(): Promise<SessionMeta> {
  const jar = await headers();
  const forwarded = jar.get("x-forwarded-for")?.split(",")[0]?.trim();
  return {
    ip: (forwarded || jar.get("x-real-ip") || "").slice(0, 64) || undefined,
    userAgent: jar.get("user-agent")?.slice(0, 300) || undefined,
  };
}

export async function createSession(userId: string, meta?: SessionMeta): Promise<void> {
  getAuthSecret();
  await connectDB();

  const jar = await cookies();
  const existing = jar.get(SESSION_COOKIE)?.value;
  if (existing) {
    const claims = await verifySessionToken(existing);
    if (claims) {
      await Session.updateOne(
        { _id: claims.sid, tokenHash: hashToken(existing) },
        { $set: { revokedAt: new Date() } }
      );
    }
  }

  const sessionId = new mongoose.Types.ObjectId();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  const ttlSeconds = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
  const token = await signSessionToken(
    { sid: sessionId.toString(), uid: userId },
    ttlSeconds
  );

  await Session.create({
    _id: sessionId,
    tokenHash: hashToken(token),
    userId: new mongoose.Types.ObjectId(userId),
    expiresAt,
    revokedAt: null,
    ...(meta ?? (await getRequestMeta())),
  });

  jar.set(SESSION_COOKIE, token, sessionCookieOptions);
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const claims = await verifySessionToken(token);
  if (!claims) return null;

  await connectDB();
  const session = await Session.findOne({
    _id: claims.sid,
    userId: claims.uid,
    tokenHash: hashToken(token),
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .select("userId")
    .lean();
  if (!session) return null;

  const user = await User.findById(session.userId)
    .select("name email role")
    .lean();
  if (!user || (user.role !== "customer" && user.role !== "admin")) return null;

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      const claims = await verifySessionToken(token);
      if (claims) {
        await connectDB();
        await Session.updateOne(
          { _id: claims.sid, tokenHash: hashToken(token), revokedAt: null },
          { $set: { revokedAt: new Date() } }
        );
      }
    } catch {}
  }
  jar.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
}

export async function revokeAllSessions(userId: string): Promise<void> {
  await connectDB();
  await Session.updateMany(
    { userId: new mongoose.Types.ObjectId(userId), revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}
