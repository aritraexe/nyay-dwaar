import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";
import { slugify } from "@/lib/validation";

export async function GET() {
  const gate = await requirePermission("team.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const members = await prisma.advocate.findMany({
    include: { services: { include: { service: { select: { id: true, title: true } } } } },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ members });
}

const createSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  roleType: z.enum(["FOUNDER", "PARTNER", "ADVOCATE", "CONSULTANT", "RESEARCHER", "ADMIN_TEAM"]),
  designation: z.string().trim().min(2).max(160),
  qualifications: z.string().max(300).optional().default(""),
  enrolmentNumber: z.string().max(120).optional().default(""),
  barAssociation: z.string().max(160).optional().default(""),
  experienceSummary: z.string().max(500).optional().default(""),
  biography: z.string().max(3000).optional().default(""),
  isProvisional: z.boolean().optional().default(true),
  isVerified: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("team.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid team member fields." }, { status: 400 });

  const d = parsed.data;
  const slug = `${slugify(d.fullName)}-${Date.now().toString(36).slice(-4)}`;
  const member = await prisma.advocate.create({ data: { ...d, slug } });
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "team.created", entityType: "ADVOCATE", entityId: member.id });
  return NextResponse.json({ ok: true, member }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("team.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "Member ID required." }, { status: 400 });

  const updated = await prisma.advocate.update({
    where: { id: body.id },
    data: {
      ...(body.fullName ? { fullName: String(body.fullName).trim().slice(0, 120) } : {}),
      ...(body.designation ? { designation: String(body.designation).trim().slice(0, 160) } : {}),
      ...(body.qualifications !== undefined ? { qualifications: String(body.qualifications).slice(0, 300) } : {}),
      ...(body.enrolmentNumber !== undefined ? { enrolmentNumber: String(body.enrolmentNumber).slice(0, 120) } : {}),
      ...(body.barAssociation !== undefined ? { barAssociation: String(body.barAssociation).slice(0, 160) } : {}),
      ...(body.biography !== undefined ? { biography: String(body.biography).slice(0, 3000) } : {}),
      ...(typeof body.isProvisional === "boolean" ? { isProvisional: body.isProvisional } : {}),
      ...(typeof body.isVerified === "boolean" ? { isVerified: body.isVerified } : {}),
      ...(typeof body.isPublished === "boolean" ? { isPublished: body.isPublished } : {}),
      ...(typeof body.consultationActive === "boolean" ? { consultationActive: body.consultationActive } : {}),
      ...(Number.isInteger(body.sortOrder) ? { sortOrder: body.sortOrder } : {}),
    },
  });
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "team.updated", entityType: "ADVOCATE", entityId: updated.id });
  return NextResponse.json({ ok: true, member: updated });
}
