import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "novacart_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

const ISSUER = "novacart";
const AUDIENCE = "novacart-web";
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;

export type SessionTokenClaims = {
  sid: string;
  uid: string;
};

export function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be configured with at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export function isSecureCookie(): boolean {
  return process.env.NODE_ENV === "production";
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isSecureCookie(),
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};

export async function signSessionToken(
  claims: SessionTokenClaims,
  expiresInSeconds = SESSION_TTL_SECONDS
): Promise<string> {
  return new SignJWT({ ...claims })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + expiresInSeconds)
    .setJti(crypto.randomUUID())
    .sign(getAuthSecret());
}

export async function verifySessionToken(token: string): Promise<SessionTokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    const { sid, uid } = payload;
    if (
      typeof sid !== "string" ||
      typeof uid !== "string" ||
      !OBJECT_ID.test(sid) ||
      !OBJECT_ID.test(uid)
    ) {
      return null;
    }
    return { sid, uid };
  } catch {
    return null;
  }
}

export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/")) return "/";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/";
  if (/[\u0000-\u001f\\]/.test(value)) return "/";
  try {
    const url = new URL(value, "http://localhost");
    if (url.origin !== "http://localhost") return "/";
    if (url.pathname === "/login" || url.pathname === "/register" || url.pathname.startsWith("/api/")) {
      return "/";
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
