import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/payments";
import { logAudit } from "@/lib/auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider: rawProvider } = await context.params;
  const provider = rawProvider.toUpperCase();
  if (provider !== "SANDBOX" && provider !== "RAZORPAY") {
    return NextResponse.json({ error: "Unknown payment provider." }, { status: 404 });
  }

  const rawBody = await request.text();
  const sigHeader =
    request.headers.get("x-razorpay-signature") ??
    request.headers.get("x-nd-webhook-signature") ??
    "";

  const signatureValid = verifyWebhookSignature(provider, rawBody, sigHeader);

  let parsed: { eventId?: string; event?: string; payload?: { orderId?: string; paymentId?: string; status?: string } };
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Malformed webhook body." }, { status: 400 });
  }

  const eventId = parsed.eventId || request.headers.get("x-razorpay-event-id") || "";
  if (!eventId) {
    return NextResponse.json({ error: "Missing webhook event ID." }, { status: 400 });
  }

  // Record webhook idempotently via unique eventId
  try {
    await prisma.webhookEvent.create({
      data: {
        provider,
        eventId,
        eventType: parsed.event || "unknown",
        signatureValid,
        processed: false,
        payloadRedacted: JSON.stringify({
          event: parsed.event,
          orderId: parsed.payload?.orderId ?? null,
          status: parsed.payload?.status ?? null,
        }),
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ ok: true, idempotentDuplicate: true });
    }
    throw err;
  }

  if (!signatureValid) {
    await logAudit({
      actorLabel: `webhook:${provider}`,
      action: "payment.webhook_invalid_signature",
      entityType: "WEBHOOK",
      severity: "SECURITY",
      metadata: { eventId },
    });
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  const orderId = parsed.payload?.orderId;
  if (orderId) {
    const txRec = await prisma.paymentTransaction.findFirst({ where: { providerOrderId: orderId } });
    if (txRec && txRec.status !== "CAPTURED" && parsed.event === "payment.captured") {
      await prisma.$transaction(async (tx) => {
        await tx.paymentTransaction.update({
          where: { id: txRec.id },
          data: {
            status: "CAPTURED",
            providerPaymentId: parsed.payload?.paymentId ?? txRec.providerPaymentId,
            verifiedAt: new Date(),
          },
        });
        await tx.appointment.update({
          where: { id: txRec.appointmentId },
          data: { paymentStatus: "PAID", status: "CONFIRMED" },
        });
      });
    }
  }

  await prisma.webhookEvent.update({ where: { eventId }, data: { processed: true } });
  return NextResponse.json({ ok: true, processed: true });
}
