import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateReference, randomToken, sha256 } from "@/lib/crypto";
import { makeActiveSlotKey } from "@/lib/slots";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";

export async function GET() {
  const gate = await requirePermission("appointments.read");
  if ("errorResponse" in gate) return gate.errorResponse;

  const [appointments, rules, exceptions] = await Promise.all([
    prisma.appointment.findMany({
      include: {
        service: { select: { id: true, title: true } },
        advocate: { select: { id: true, fullName: true } },
        payments: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { slotStartIso: "desc" },
      take: 200,
    }),
    prisma.availabilityRule.findMany({ orderBy: { dayOfWeek: "asc" } }),
    prisma.availabilityException.findMany({ orderBy: { dateIso: "asc" } }),
  ]);

  return NextResponse.json({ appointments, rules, exceptions });
}

const createManualSchema = z.object({
  action: z.literal("CREATE_MANUAL"),
  mode: z.enum(["ONLINE", "IN_PERSON"]),
  clientName: z.string().min(2),
  clientEmail: z.string().email(),
  clientPhone: z.string().default(""),
  serviceId: z.string().nullable().optional(),
  advocateId: z.string().nullable().optional(),
  slotStartIso: z.string().datetime(),
  durationMinutes: z.number().int().min(15).max(180).default(45),
  matterSummary: z.string().default(""),
  meetingLinkNote: z.string().default(""),
});

const createRuleSchema = z.object({
  action: z.literal("UPDATE_RULE"),
  id: z.string().optional(),
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  slotMinutes: z.number().int().min(15).max(120),
  mode: z.enum(["ONLINE", "IN_PERSON", "HYBRID"]),
  isActive: z.boolean(),
});

const addExceptionSchema = z.object({
  action: z.literal("ADD_EXCEPTION"),
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isClosed: z.boolean().default(true),
  reason: z.string().default(""),
});

export async function POST(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("appointments.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  const body = await request.json().catch(() => null);
  if (body?.action === "UPDATE_RULE") {
    const p = createRuleSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: "Invalid availability rule." }, { status: 400 });
    const rule = p.data.id
      ? await prisma.availabilityRule.update({
          where: { id: p.data.id },
          data: {
            dayOfWeek: p.data.dayOfWeek,
            startTime: p.data.startTime,
            endTime: p.data.endTime,
            slotMinutes: p.data.slotMinutes,
            mode: p.data.mode,
            isActive: p.data.isActive,
          },
        })
      : await prisma.availabilityRule.create({
          data: {
            dayOfWeek: p.data.dayOfWeek,
            startTime: p.data.startTime,
            endTime: p.data.endTime,
            slotMinutes: p.data.slotMinutes,
            mode: p.data.mode,
            isActive: p.data.isActive,
          },
        });
    await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "availability.updated", entityType: "AVAILABILITY", entityId: rule.id });
    return NextResponse.json({ ok: true, rule });
  }

  if (body?.action === "ADD_EXCEPTION") {
    const p = addExceptionSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: "Invalid exception date." }, { status: 400 });
    const exception = await prisma.availabilityException.create({
      data: { dateIso: p.data.dateIso, isClosed: p.data.isClosed, reason: p.data.reason },
    });
    return NextResponse.json({ ok: true, exception }, { status: 201 });
  }

  const parsed = createManualSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid booking fields." }, { status: 400 });
  const d = parsed.data;
  const start = new Date(d.slotStartIso);
  start.setUTCSeconds(0, 0);
  const end = new Date(start.getTime() + d.durationMinutes * 60000);
  const activeSlotKey = makeActiveSlotKey(d.advocateId || null, start.toISOString());

  try {
    const appointment = await prisma.appointment.create({
      data: {
        referenceNumber: generateReference("APT"),
        mode: d.mode,
        serviceId: d.serviceId || null,
        advocateId: d.advocateId || null,
        managedByUserId: gate.session.user.id,
        clientName: d.clientName,
        clientEmail: d.clientEmail.toLowerCase(),
        clientPhone: d.clientPhone,
        matterSummary: d.matterSummary,
        meetingLinkNote: d.meetingLinkNote,
        slotStartIso: start.toISOString(),
        slotEndIso: end.toISOString(),
        durationMinutes: d.durationMinutes,
        activeSlotKey,
        status: "CONFIRMED",
        paymentStatus: "NOT_REQUIRED",
        cancellationTokenHash: sha256(randomToken(24)),
        createdByAdmin: true,
      },
    });
    await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "appointment.created_manual", entityType: "APPOINTMENT", entityId: appointment.id });
    return NextResponse.json({ ok: true, appointment }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "Slot already booked — double-booking prevented." }, { status: 409 });
    }
    throw err;
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["REQUESTED", "PENDING_PAYMENT", "CONFIRMED", "RESCHEDULED", "CANCELLED", "COMPLETED", "NO_SHOW"]).optional(),
  slotStartIso: z.string().datetime().optional(),
  meetingLinkNote: z.string().max(500).optional(),
  cancellationReason: z.string().max(400).optional(),
});

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("appointments.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });

  const existing = await prisma.appointment.findUnique({ where: { id: parsed.data.id } });
  if (!existing) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });

  const nextStatus = parsed.data.status ?? existing.status;
  const freeingStatuses = new Set(["CANCELLED", "COMPLETED", "NO_SHOW"]);
  let nextSlotStart = existing.slotStartIso;
  let nextSlotEnd = existing.slotEndIso;
  if (parsed.data.slotStartIso) {
    const start = new Date(parsed.data.slotStartIso);
    start.setUTCSeconds(0, 0);
    nextSlotStart = start.toISOString();
    nextSlotEnd = new Date(start.getTime() + existing.durationMinutes * 60000).toISOString();
  }
  const nextActiveKey = freeingStatuses.has(nextStatus)
    ? null
    : makeActiveSlotKey(existing.advocateId, nextSlotStart);

  try {
    const updated = await prisma.appointment.update({
      where: { id: existing.id },
      data: {
        status: nextStatus,
        slotStartIso: nextSlotStart,
        slotEndIso: nextSlotEnd,
        activeSlotKey: nextActiveKey,
        ...(parsed.data.meetingLinkNote !== undefined ? { meetingLinkNote: parsed.data.meetingLinkNote } : {}),
        ...(parsed.data.cancellationReason !== undefined ? { cancellationReason: parsed.data.cancellationReason } : {}),
      },
    });
    await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "appointment.updated", entityType: "APPOINTMENT", entityId: existing.id, metadata: { status: nextStatus } });
    return NextResponse.json({ ok: true, appointment: updated });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "Target slot is already booked." }, { status: 409 });
    }
    throw err;
  }
}
