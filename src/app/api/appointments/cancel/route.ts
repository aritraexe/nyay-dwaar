import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sha256, timingSafeEqualHex } from "@/lib/crypto";
import { logAudit } from "@/lib/auth";

const cancelSchema = z.object({
  referenceNumber: z.string().trim().min(6).max(40),
  cancellationToken: z.string().trim().min(16).max(120),
  reason: z.string().trim().max(400).optional().default(""),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = cancelSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide valid reference number and cancellation token." }, { status: 400 });
  }

  const appointment = await prisma.appointment.findUnique({
    where: { referenceNumber: parsed.data.referenceNumber.toUpperCase() },
  });

  if (!appointment) {
    return NextResponse.json({ error: "Appointment not found or token invalid." }, { status: 404 });
  }

  const providedHash = sha256(parsed.data.cancellationToken);
  if (!timingSafeEqualHex(providedHash, appointment.cancellationTokenHash)) {
    return NextResponse.json({ error: "Appointment not found or token invalid." }, { status: 403 });
  }

  if (appointment.status === "CANCELLED" || appointment.status === "COMPLETED") {
    return NextResponse.json({ error: `Appointment is already ${appointment.status.toLowerCase()}.` }, { status: 409 });
  }

  // Clearing activeSlotKey atomically frees the slot for future bookings!
  const updated = await prisma.appointment.update({
    where: { id: appointment.id },
    data: {
      status: "CANCELLED",
      activeSlotKey: null,
      cancellationReason: parsed.data.reason || "Cancelled by client via confirmation token.",
    },
  });

  await logAudit({
    actorLabel: "public:cancel-token",
    action: "appointment.cancelled_by_client",
    entityType: "APPOINTMENT",
    entityId: appointment.id,
    metadata: { referenceNumber: updated.referenceNumber },
  });

  return NextResponse.json({
    ok: true,
    referenceNumber: updated.referenceNumber,
    status: updated.status,
  });
}
