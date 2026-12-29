import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";
import { slugify } from "@/lib/validation";

export async function GET() {
  const gate = await requirePermission("careers.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const [opportunities, applications] = await Promise.all([
    prisma.careerOpportunity.findMany({ include: { _count: { select: { applications: true } } }, orderBy: { sortOrder: "asc" } }),
    prisma.careerApplication.findMany({
      include: {
        opportunity: { select: { title: true, slug: true } },
        resumeDoc: { select: { id: true, originalName: true, sizeBytes: true, mimeType: true } },
        supportingDoc: { select: { id: true, originalName: true, sizeBytes: true } },
        notes: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return NextResponse.json({ opportunities, applications });
}

const createOppSchema = z.object({
  title: z.string().trim().min(3).max(160),
  department: z.string().trim().min(2).max(100),
  employmentType: z.enum(["FULL_TIME", "INTERNSHIP", "RESEARCH_FELLOW", "CONTRACT"]),
  location: z.string().trim().min(2).max(120),
  experienceReq: z.string().max(160).optional().default(""),
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().min(20).max(5000),
  isPlaceholder: z.boolean().default(false),
  status: z.enum(["DRAFT", "PUBLISHED", "CLOSED", "ARCHIVED"]).default("DRAFT"),
});

export async function POST(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("careers.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const parsed = createOppSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid vacancy fields." }, { status: 400 });

  const d = parsed.data;
  // Prevent accidentally publishing a placeholder vacancy as live!
  const safeStatus = d.isPlaceholder && d.status === "PUBLISHED" ? "DRAFT" : d.status;
  const opp = await prisma.careerOpportunity.create({
    data: { ...d, status: safeStatus, slug: `${slugify(d.title)}-${Date.now().toString(36).slice(-4)}` },
  });
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "career.opportunity_created", entityType: "CAREER", entityId: opp.id });
  return NextResponse.json({ ok: true, opportunity: opp }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("careers.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const body = await request.json().catch(() => null);

  if (body?.kind === "APPLICATION" && body.id) {
    const updated = await prisma.careerApplication.update({
      where: { id: body.id },
      data: {
        ...(body.status ? { status: String(body.status) } : {}),
        ...(body.interviewNote !== undefined ? { interviewNote: String(body.interviewNote).slice(0, 500) } : {}),
        ...(body.interviewScheduledAt !== undefined ? { interviewScheduledAt: body.interviewScheduledAt ? new Date(body.interviewScheduledAt) : null } : {}),
      },
    });
    if (body.note) {
      await prisma.applicationNote.create({
        data: { applicationId: body.id, authorId: gate.session.user.id, authorName: gate.session.user.fullName, content: String(body.note).slice(0, 1500) },
      });
    }
    await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "career.application_updated", entityType: "CAREER_APPLICATION", entityId: body.id, metadata: { status: body.status } });
    return NextResponse.json({ ok: true, application: updated });
  }

  if (!body?.id) return NextResponse.json({ error: "ID required." }, { status: 400 });
  const existing = await prisma.careerOpportunity.findUnique({ where: { id: body.id } });
  if (!existing) return NextResponse.json({ error: "Vacancy not found." }, { status: 404 });
  const nextIsPlaceholder = typeof body.isPlaceholder === "boolean" ? body.isPlaceholder : existing.isPlaceholder;
  if (body.status === "PUBLISHED" && nextIsPlaceholder) {
    return NextResponse.json({ error: "Mark this opportunity as non-placeholder verified vacancy before publishing." }, { status: 400 });
  }
  const updated = await prisma.careerOpportunity.update({
    where: { id: body.id },
    data: {
      ...(body.status ? { status: String(body.status) } : {}),
      isPlaceholder: nextIsPlaceholder,
      ...(body.title ? { title: String(body.title).slice(0, 160) } : {}),
    },
  });
  return NextResponse.json({ ok: true, opportunity: updated });
}
