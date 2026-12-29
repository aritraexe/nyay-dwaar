import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decryptSecret, sha256, verifyPassword, verifyTotpCode } from "@/lib/crypto";
import { createSession, logAudit, setSessionCookie, verifySameOrigin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema, safeJsonParse } from "@/lib/validation";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export async function POST(request: Request) {
  if (!(await verifySameOrigin())) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = await checkRateLimit({ key: `login:${ip}`, limit: 15, windowSeconds: 300 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide valid email and password credentials." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user || !user.isActive) {
    await logAudit({
      actorLabel: email,
      action: "auth.login_failed",
      entityType: "USER",
      severity: "WARN",
      ipAddress: ip,
      metadata: { reason: "unknown_or_inactive" },
    });
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return NextResponse.json(
      { error: "Account temporarily locked due to repeated failed attempts. Try again later." },
      { status: 423 }
    );
  }

  const validPw = verifyPassword(parsed.data.password, user.passwordHash);
  if (!validPw) {
    const nextCount = user.failedLoginCount + 1;
    const lockedUntil = nextCount >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60000) : null;
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: nextCount, lockedUntil },
    });
    await logAudit({
      actorUserId: user.id,
      actorLabel: user.email,
      action: "auth.login_failed",
      entityType: "USER",
      entityId: user.id,
      severity: lockedUntil ? "SECURITY" : "WARN",
      ipAddress: ip,
      metadata: { reason: "bad_password", failedLoginCount: nextCount },
    });
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  // Handle TOTP MFA if enabled on this account
  let mfaPassed = true;
  if (user.mfaEnabled && user.mfaSecretEnc) {
    const code = parsed.data.totpCode?.trim() ?? "";
    if (!code) {
      return NextResponse.json(
        { mfaRequired: true, message: "Enter your 6-digit authenticator code or recovery code." },
        { status: 200 }
      );
    }
    const secret = decryptSecret(user.mfaSecretEnc);
    const validTotp = verifyTotpCode(secret, code);
    let usedBackup = false;

    if (!validTotp && user.mfaBackupHashes) {
      const hashed = sha256(code.toUpperCase());
      const list = safeJsonParse<string[]>(user.mfaBackupHashes, []);
      if (list.includes(hashed)) {
        usedBackup = true;
        await prisma.user.update({
          where: { id: user.id },
          data: { mfaBackupHashes: JSON.stringify(list.filter((h) => h !== hashed)) },
        });
      }
    }

    if (!validTotp && !usedBackup) {
      await logAudit({
        actorUserId: user.id,
        actorLabel: user.email,
        action: "auth.mfa_failed",
        entityType: "USER",
        entityId: user.id,
        severity: "SECURITY",
        ipAddress: ip,
      });
      return NextResponse.json({ error: "Invalid authenticator or recovery code.", mfaRequired: true }, { status: 401 });
    }
    mfaPassed = true;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
  });

  const rawToken = await createSession(user.id, mfaPassed, request.headers);
  await logAudit({
    actorUserId: user.id,
    actorLabel: user.email,
    action: "auth.login_success",
    entityType: "USER",
    entityId: user.id,
    ipAddress: ip,
    metadata: { role: user.role.key, mfaEnabled: user.mfaEnabled },
  });

  const response = NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      roleKey: user.role.key,
      roleName: user.role.name,
      mfaEnabled: user.mfaEnabled,
    },
  });
  setSessionCookie(response, rawToken);
  return response;
}
