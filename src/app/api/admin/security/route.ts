import { NextResponse } from "next/server";
import { z } from "zod";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import {
  buildOtpAuthUri,
  decryptSecret,
  encryptSecret,
  generateTotpSecret,
  hashPassword,
  randomToken,
  sha256,
  verifyTotpCode,
} from "@/lib/crypto";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";

export async function GET() {
  const gate = await requirePermission("audit.read");
  if ("errorResponse" in gate) return gate.errorResponse;

  const canManageUsers = gate.session.user.roleKey === "SUPER_ADMIN" || gate.session.user.permissions.has("users.manage");
  const [auditEvents, sessions, users, roles] = await Promise.all([
    prisma.auditEvent.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
    prisma.session.findMany({
      where: { userId: gate.session.user.id, expiresAt: { gt: new Date() } },
      select: { id: true, ipAddress: true, userAgent: true, mfaPassed: true, createdAt: true, lastSeenAt: true },
    }),
    canManageUsers
      ? prisma.user.findMany({
          select: { id: true, email: true, fullName: true, isActive: true, mfaEnabled: true, lastLoginAt: true, createdAt: true, role: { select: { id: true, key: true, name: true } } },
          orderBy: { createdAt: "asc" },
        })
      : Promise.resolve([]),
    canManageUsers ? prisma.role.findMany({ orderBy: { key: "asc" } }) : Promise.resolve([]),
  ]);

  return NextResponse.json({
    me: {
      id: gate.session.user.id,
      email: gate.session.user.email,
      mfaEnabled: gate.session.user.mfaEnabled,
      roleKey: gate.session.user.roleKey,
      canManageUsers,
    },
    auditEvents,
    sessions,
    users,
    roles,
  });
}

const createUserSchema = z.object({
  action: z.literal("CREATE_USER"),
  email: z.string().email().max(160),
  fullName: z.string().min(2).max(120),
  roleKey: z.enum(["ADMIN", "CONTENT_EDITOR", "ENQUIRY_MANAGER", "ADVOCATE", "RECRUITMENT_MANAGER"]),
  password: z.string().min(12, "Temporary password must be at least 12 characters.").max(120),
});

export async function POST(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const body = await request.json().catch(() => null);

  if (body?.action === "MFA_INIT") {
    const gate = await requirePermission("dashboard.read");
    if ("errorResponse" in gate) return gate.errorResponse;
    const secret = generateTotpSecret();
    const otpauthUri = buildOtpAuthUri(gate.session.user.email, secret, "Nyay Dwaar");
    const qrDataUrl = await QRCode.toDataURL(otpauthUri, { width: 200, margin: 1 });
    await prisma.user.update({
      where: { id: gate.session.user.id },
      data: { mfaSecretEnc: encryptSecret(secret) },
    });
    return NextResponse.json({ ok: true, secret, qrDataUrl });
  }

  if (body?.action === "MFA_ENABLE") {
    const gate = await requirePermission("dashboard.read");
    if ("errorResponse" in gate) return gate.errorResponse;
    const user = await prisma.user.findUnique({ where: { id: gate.session.user.id } });
    if (!user?.mfaSecretEnc) return NextResponse.json({ error: "Initialize MFA setup first." }, { status: 400 });
    const secret = decryptSecret(user.mfaSecretEnc);
    if (!verifyTotpCode(secret, String(body.code ?? ""))) {
      return NextResponse.json({ error: "Invalid 6-digit authenticator code." }, { status: 400 });
    }
    const recoveryCodes = Array.from({ length: 6 }, () => randomToken(4).toUpperCase());
    await prisma.user.update({
      where: { id: user.id },
      data: {
        mfaEnabled: true,
        mfaBackupHashes: JSON.stringify(recoveryCodes.map((c) => sha256(c))),
      },
    });
    await logAudit({ actorUserId: user.id, actorLabel: user.email, action: "auth.mfa_enabled", entityType: "USER", entityId: user.id, severity: "SECURITY" });
    return NextResponse.json({ ok: true, recoveryCodes });
  }

  if (body?.action === "REVOKE_SESSION" && body.sessionId) {
    const gate = await requirePermission("dashboard.read");
    if ("errorResponse" in gate) return gate.errorResponse;
    await prisma.session.deleteMany({ where: { id: String(body.sessionId), userId: gate.session.user.id } });
    return NextResponse.json({ ok: true });
  }

  if (body?.action === "CREATE_USER") {
    const gate = await requirePermission("users.manage");
    if ("errorResponse" in gate) return gate.errorResponse;
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid user creation fields." }, { status: 400 });
    const role = await prisma.role.findUnique({ where: { key: parsed.data.roleKey } });
    if (!role) return NextResponse.json({ error: "Role not found." }, { status: 400 });
    const created = await prisma.user.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        fullName: parsed.data.fullName,
        roleId: role.id,
        passwordHash: hashPassword(parsed.data.password),
        isActive: true,
      },
      select: { id: true, email: true, fullName: true, isActive: true, role: { select: { key: true, name: true } } },
    });
    await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "user.created", entityType: "USER", entityId: created.id, severity: "SECURITY", metadata: { roleKey: parsed.data.roleKey } });
    return NextResponse.json({ ok: true, user: created }, { status: 201 });
  }

  return NextResponse.json({ error: "Unsupported security action." }, { status: 400 });
}

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("users.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const body = await request.json().catch(() => null);
  if (!body?.id || typeof body.isActive !== "boolean") {
    return NextResponse.json({ error: "User ID and isActive required." }, { status: 400 });
  }
  if (body.id === gate.session.user.id && !body.isActive) {
    return NextResponse.json({ error: "Cannot deactivate your own active session account." }, { status: 400 });
  }
  const updated = await prisma.user.update({ where: { id: body.id }, data: { isActive: body.isActive } });
  if (!body.isActive) {
    await prisma.session.deleteMany({ where: { userId: body.id } });
  }
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: body.isActive ? "user.activated" : "user.deactivated", entityType: "USER", entityId: body.id, severity: "SECURITY" });
  return NextResponse.json({ ok: true, isActive: updated.isActive });
}
