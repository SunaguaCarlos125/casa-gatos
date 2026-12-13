import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { authRateLimits } from "@/db/schema";

export const SESSION_COOKIE_NAME = "gatos_session";
export const MEMBER_COOKIE_NAME = "gatos_member";

const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 días
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutos

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "Falta la variable de entorno AUTH_SECRET (mínimo 16 caracteres)."
    );
  }
  return secret;
}

function getFamilyPin(): string {
  const pin = process.env.FAMILY_PIN;
  if (!pin || pin.trim().length === 0) {
    throw new Error("Falta la variable de entorno FAMILY_PIN.");
  }
  return pin.trim();
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");
}

export function createSessionToken(): string {
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const payload = `v1.${expiresAt}`;
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [version, expiresStr, providedSig] = parts;
  if (version !== "v1") return false;

  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) {
    return false;
  }

  const expectedSig = signPayload(`${version}.${expiresStr}`);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

export async function isAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}

export async function setSessionCookie(): Promise<void> {
  const token = createSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

function constantTimePinMatch(input: string, expected: string): boolean {
  const hashA = crypto.createHash("sha256").update(input.trim()).digest();
  const hashB = crypto.createHash("sha256").update(expected.trim()).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

async function getClientIpHash(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  const realIp = headerList.get("x-real-ip");
  const rawIp = forwarded?.split(",")[0]?.trim() || realIp?.trim() || "local";
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(rawIp)
    .digest("hex");
}

export type PinAttemptResult =
  | { ok: true }
  | { ok: false; locked: true; retryAfterSeconds: number }
  | { ok: false; locked: false; remainingAttempts: number };

export async function verifyPinWithRateLimit(
  pinInput: string
): Promise<PinAttemptResult> {
  const db = getDb();
  const ipHash = await getClientIpHash();
  const now = new Date();

  const existing = await db
    .select()
    .from(authRateLimits)
    .where(eq(authRateLimits.ipHash, ipHash))
    .limit(1);

  const record = existing[0];

  if (record?.lockedUntil && record.lockedUntil.getTime() > now.getTime()) {
    const retryAfterSeconds = Math.ceil(
      (record.lockedUntil.getTime() - now.getTime()) / 1000
    );
    return { ok: false, locked: true, retryAfterSeconds };
  }

  const expectedPin = getFamilyPin();
  if (constantTimePinMatch(pinInput, expectedPin)) {
    if (record) {
      await db
        .delete(authRateLimits)
        .where(eq(authRateLimits.ipHash, ipHash));
    }
    return { ok: true };
  }

  // PIN incorrecto: incrementar contador (si el bloqueo previo ya venció, reinicia desde 1)
  const prevAttempts =
    record?.lockedUntil && record.lockedUntil.getTime() <= now.getTime()
      ? 0
      : (record?.failedAttempts ?? 0);

  const nextAttempts = prevAttempts + 1;
  const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
  const lockedUntil = shouldLock
    ? new Date(now.getTime() + LOCKOUT_DURATION_MS)
    : null;

  await db
    .insert(authRateLimits)
    .values({
      ipHash,
      failedAttempts: nextAttempts,
      lockedUntil,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: authRateLimits.ipHash,
      set: {
        failedAttempts: nextAttempts,
        lockedUntil,
        updatedAt: now,
      },
    });

  if (shouldLock) {
    return {
      ok: false,
      locked: true,
      retryAfterSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
    };
  }

  return {
    ok: false,
    locked: false,
    remainingAttempts: MAX_FAILED_ATTEMPTS - nextAttempts,
  };
}
