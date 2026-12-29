import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { sha256, randomToken } from "./crypto";

export const SESSION_COOKIE_NAME = "nd_session";
const SESSION_TTL_HOURS = 12;

export interface AuthenticatedSession {
  sessionId: string;
  mfaPassed: boolean;
  user: {
    id: string;
    email: string;
    fullName: string;
    roleKey: string;
    roleName: string;
    mfaEnabled: boolean;
    permissions: Set<string>;
  };
}

export async function createSession(userId: string, mfaPassed: boolean, reqHeaders?: Headers): Promise<string> {
  const rawToken = randomToken(32);
  const tokenHash = sha256(rawToken);
  const ip = reqHeaders?.get("x-forwarded-for")?.split(",")[0]?.trim() ?? reqHeaders?.get("x-real-ip") ?? null;
  const userAgent = reqHeaders?.get("user-agent")?.slice(0, 300) ?? null;
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000);

  await prisma.session.create({
    data: { tokenHash, userId, mfaPassed, ipAddress: ip, userAgent, expiresAt },
  });

  return rawToken;
}

export function setSessionCookie(response: NextResponse, rawToken: string): void {
  const isSecure = process.env.COOKIE_SECURE === "true" || (process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false");
  response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: SESSION_TTL_HOURS * 3600,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionFromToken(rawToken: string | undefined): Promise<AuthenticatedSession | null> {
  if (!rawToken || rawToken.length < 32) return null;
  const tokenHash = sha256(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          role: {
            include: { permissions: { include: { permission: true } } },
          },
        },
      },
    },
  });

  if (!session || session.expiresAt < new Date() || !session.user.isActive) {
    return null;
  }

  return {
    sessionId: session.id,
    mfaPassed: session.mfaPassed,
    user: {
      id: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      roleKey: session.user.role.key,
      roleName: session.user.role.name,
      mfaEnabled: session.user.mfaEnabled,
      permissions: new Set(session.user.role.permissions.map((rp) => rp.permission.key)),
    },
  };
}

export async function getCurrentSession(): Promise<AuthenticatedSession | null> {
  const cookieStore = await cookies();
  return getSessionFromToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

export async function requirePermission(
  permission: string,
  opts?: { allowPendingMfa?: boolean }
): Promise<{ session: AuthenticatedSession } | { errorResponse: NextResponse }> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
  if (session.user.mfaEnabled && !session.mfaPassed && !opts?.allowPendingMfa) {
    return {
      errorResponse: NextResponse.json({ error: "Multi-factor verification required.", code: "MFA_REQUIRED" }, { status: 403 }),
    };
  }
  if (session.user.roleKey !== "SUPER_ADMIN" && !session.user.permissions.has(permission)) {
    return {
      errorResponse: NextResponse.json({ error: "Insufficient permissions for this action." }, { status: 403 }),
    };
  }
  return { session };
}

export async function verifySameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return true; // Non-browser curl/server clients carry no Origin; cookies are SameSite=Lax
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

export async function logAudit(params: {
  actorUserId?: string | null;
  actorLabel: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  severity?: "INFO" | "WARN" | "SECURITY";
  ipAddress?: string | null;
}): Promise<void> {
  // Redact any sensitive keys before writing to audit log
  const safeMeta = params.metadata ? redactObject(params.metadata) : undefined;
  try {
    await prisma.auditEvent.create({
      data: {
        actorUserId: params.actorUserId ?? null,
        actorLabel: params.actorLabel,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        metadata: safeMeta ? JSON.stringify(safeMeta) : null,
        severity: params.severity ?? "INFO",
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to write audit event", err);
  }
}

const REDACTED_KEYS = new Set(["password", "passwordhash", "secret", "token", "cvv", "card", "message", "mattersummary", "coverletter", "mfaSecretEnc"]);

function redactObject(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (REDACTED_KEYS.has(k.toLowerCase())) {
      out[k] = "[REDACTED]";
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = redactObject(v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}
