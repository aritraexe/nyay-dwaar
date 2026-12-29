import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateReference, randomToken, sha256 } from "@/lib/crypto";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { appointmentSchema } from "@/lib/validation";
import { getAvailableSlotsForDate, makeActiveSlotKey } from "@/lib/slots";
import { createPaymentOrder, type PaymentMode } from "@/lib/payments";
import { createAdminNotification, trackAnalyticsEvent } from "@/lib/queries";
import { logAudit } from "@/lib/auth";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit({ key: `booking:${ip}`, limit: 10, windowSeconds: 600 });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Booking rate limit reached. Please try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your booking details.", fields: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const durationMinutes = settings?.defaultSlotMinutes ?? 45;
  const slotStart = new Date(d.slotStartIso);
  slotStart.setUTCSeconds(0, 0);
  const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60000);

  // Verify chosen slot is genuinely open in configured availability rules
  const istDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings?.defaultTimezone || "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(slotStart);

  const openSlots = await getAvailableSlotsForDate({
    dateIso: istDate,
    mode: d.mode,
    advocateId: d.advocateId || null,
  });
  const matching = openSlots.find((s) => s.startIso === slotStart.toISOString() && s.available);
  if (!matching) {
    return NextResponse.json(
      { error: "That time slot is no longer available. Please choose another slot." },
      { status: 409 }
    );
  }

  const activeSlotKey = makeActiveSlotKey(d.advocateId || null, slotStart.toISOString());
  const referenceNumber = generateReference("APT");
  const rawCancelToken = randomToken(24);
  const cancellationTokenHash = sha256(rawCancelToken);

  const paymentMode = (settings?.paymentMode ?? "DISABLED") as PaymentMode;
  const feeInr = paymentMode !== "DISABLED" && (settings?.consultationFeeInr ?? 0) > 0 ? settings!.consultationFeeInr : 0;
  const requiresPayment = feeInr > 0;

  let appointment;
  try {
    appointment = await prisma.$transaction(async (tx) => {
      return tx.appointment.create({
        data: {
          referenceNumber,
          mode: d.mode,
          serviceId: d.serviceId || null,
          advocateId: d.advocateId || null,
          clientName: d.clientName,
          clientEmail: d.clientEmail.toLowerCase(),
          clientPhone: d.clientPhone,
          clientCity: d.clientCity || "",
          matterSummary: d.matterSummary,
          slotStartIso: slotStart.toISOString(),
          slotEndIso: slotEnd.toISOString(),
          durationMinutes,
          timezone: d.timezone || settings?.defaultTimezone || "Asia/Kolkata",
          activeSlotKey,
          status: requiresPayment ? "PENDING_PAYMENT" : "REQUESTED",
          paymentStatus: requiresPayment ? "PENDING" : "NOT_REQUIRED",
          feeInr,
          cancellationTokenHash,
        },
      });
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "This slot was just reserved by another visitor. Please select a different time." },
        { status: 409 }
      );
    }
    throw err;
  }

  let paymentOrder: {
    provider: string;
    mode: string;
    providerOrderId: string;
    publicKeyId: string | null;
    amountPaise: number;
    paymentReference: string;
  } | null = null;

  if (requiresPayment) {
    try {
      const amountPaise = feeInr * 100;
      const order = await createPaymentOrder(paymentMode, {
        amountPaise,
        currency: "INR",
        receipt: referenceNumber,
        notes: { appointmentRef: referenceNumber },
      });
      const paymentReference = generateReference("PAY");
      await prisma.paymentTransaction.create({
        data: {
          referenceNumber: paymentReference,
          idempotencyKey: `apt:${appointment.id}:${amountPaise}`,
          appointmentId: appointment.id,
          provider: order.provider,
          mode: order.mode,
          providerOrderId: order.providerOrderId,
          amountPaise,
          currency: "INR",
          status: "CREATED",
        },
      });
      paymentOrder = { ...order, amountPaise, paymentReference };
    } catch (payErr) {
      // Fall back gracefully without breaking reservation record
      console.error("Payment order error:", payErr);
    }
  }

  await createAdminNotification({
    title: `Appointment ${referenceNumber}`,
    message: `${d.clientName} requested a ${d.mode.toLowerCase()} slot on ${istDate}.`,
    link: `/admin/appointments?ref=${referenceNumber}`,
  });

  await logAudit({
    actorLabel: "public",
    action: "appointment.booked",
    entityType: "APPOINTMENT",
    entityId: appointment.id,
    ipAddress: ip,
    metadata: { referenceNumber, mode: d.mode, requiresPayment, feeInr },
  });

  await trackAnalyticsEvent({
    eventName: "APPOINTMENT_BOOKED",
    path: "/consultations",
  });

  return NextResponse.json(
    {
      ok: true,
      appointment: {
        id: appointment.id,
        referenceNumber,
        status: appointment.status,
        paymentStatus: appointment.paymentStatus,
        mode: appointment.mode,
        slotStartIso: appointment.slotStartIso,
        slotEndIso: appointment.slotEndIso,
        timezone: appointment.timezone,
        feeInr,
        cancellationToken: rawCancelToken,
      },
      paymentOrder,
    },
    { status: 201 }
  );
}
