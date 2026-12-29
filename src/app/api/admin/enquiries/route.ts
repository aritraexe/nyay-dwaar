import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";
import { escapeCsvCell } from "@/lib/validation";

export async function GET(request: Request) {
  const gate = await requirePermission("enquiries.read");
  if ("errorResponse" in gate) return gate.errorResponse;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "";
  const q = (searchParams.get("q") || "").trim();
  const format = searchParams.get("format") || "json";

  const where = {
    ...(status && status !== "ALL" ? { status } : {}),
    ...(q
      ? {
          OR: [
            { referenceNumber: { contains: q } },
            { fullName: { contains: q } },
            { email: { contains: q } },
            { subject: { contains: q } },
          ],
        }
      : {}),
  };

  const enquiries = await prisma.enquiry.findMany({
    where,
    include: {
      service: { select: { id: true, title: true, slug: true } },
      assignedUser: { select: { id: true, fullName: true, email: true } },
      notes: { orderBy: { createdAt: "desc" } },
      events: { orderBy: { createdAt: "desc" }, take: 20 },
    },
    orderBy: { createdAt: "desc" },
    take: 250,
  });

  if (format === "csv") {
    const exportGate = await requirePermission("enquiries.manage");
    if ("errorResponse" in exportGate) return exportGate.errorResponse;

    const header = ["Reference", "Status", "Priority", "Full Name", "Email", "Phone", "City", "Service", "Subject", "Created At"].join(",");
    const rows = enquiries.map((e) =>
      [
        escapeCsvCell(e.referenceNumber),
        escapeCsvCell(e.status),
        escapeCsvCell(e.priority),
        escapeCsvCell(e.fullName),
        escapeCsvCell(e.email),
        escapeCsvCell(e.phone),
        escapeCsvCell(e.city),
        escapeCsvCell(e.service?.title ?? ""),
        escapeCsvCell(e.subject),
        escapeCsvCell(e.createdAt.toISOString()),
      ].join(",")
    );
    await logAudit({
      actorUserId: gate.session.user.id,
      actorLabel: gate.session.user.email,
      action: "enquiry.exported_csv",
      entityType: "ENQUIRY",
      metadata: { count: enquiries.length },
    });
    return new NextResponse([header, ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="nyay-dwaar-enquiries.csv"',
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return NextResponse.json({ enquiries });
}

const updateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "IN_REVIEW", "CONTACTED", "SCHEDULED", "RESOLVED", "CLOSED", "ARCHIVED"]).optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH"]).optional(),
  assignedUserId: z.string().nullable().optional(),
  followUpDate: z.string().nullable().optional(),
  note: z.string().trim().max(2000).optional(),
});

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("enquiries.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });

  const { id, status, priority, assignedUserId, followUpDate, note } = parsed.data;
  const existing = await prisma.enquiry.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });

  const updated = await prisma.$transaction(async (tx) => {
    const rec = await tx.enquiry.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
        ...(assignedUserId !== undefined ? { assignedUserId: assignedUserId || null } : {}),
        ...(followUpDate !== undefined ? { followUpDate: followUpDate ? new Date(followUpDate) : null } : {}),
      },
    });
    if (status && status !== existing.status) {
      await tx.enquiryEvent.create({
        data: {
          enquiryId: id,
          actorId: gate.session.user.id,
          eventType: "STATUS_CHANGE",
          detail: `Status changed from ${existing.status} to ${status} by ${gate.session.user.fullName}.`,
        },
      });
    }
    if (note) {
      await tx.enquiryNote.create({
        data: {
          enquiryId: id,
          authorId: gate.session.user.id,
          authorName: gate.session.user.fullName,
          content: note,
        },
      });
      await tx.enquiryEvent.create({
        data: {
          enquiryId: id,
          actorId: gate.session.user.id,
          eventType: "NOTE_ADDED",
          detail: `Internal note added by ${gate.session.user.fullName}.`,
        },
      });
    }
    return rec;
  });

  await logAudit({
    actorUserId: gate.session.user.id,
    actorLabel: gate.session.user.email,
    action: "enquiry.updated",
    entityType: "ENQUIRY",
    entityId: id,
    metadata: { status, priority, addedNote: Boolean(note) },
  });

  return NextResponse.json({ ok: true, enquiry: updated });
}
