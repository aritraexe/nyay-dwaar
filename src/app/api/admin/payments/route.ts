import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";
import crypto from "crypto";

export async function GET() {
  const gate = await requirePermission("payments.read");
  if ("errorResponse" in gate) return gate.errorResponse;

  const [transactions, webhooks, settings] = await Promise.all([
    prisma.paymentTransaction.findMany({
      include: { appointment: { select: { referenceNumber: true, clientName: true, status: true } } },
      orderBy: { createdAt: "desc" },
      take: 150,
    }),
    prisma.webhookEvent.findMany({ orderBy: { receivedAt: "desc" }, take: 50 }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { paymentMode: true, consultationFeeInr: true, cancellationPolicy: true, razorpayKeyId: true },
    }),
  ]);

  return NextResponse.json({
    transactions,
    webhooks,
    config: {
      ...settings,
      hasServerKeySecret: Boolean(process.env.RAZORPAY_KEY_SECRET),
      hasWebhookSecret: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
    },
  });
}

const patchSchema = z.object({
  action: z.enum(["UPDATE_CONFIG", "RECORD_REFUND"]),
  paymentMode: z.enum(["DISABLED", "SANDBOX", "RAZORPAY"]).optional(),
  consultationFeeInr: z.number().int().min(0).max(250000).optional(),
  cancellationPolicy: z.string().max(2000).optional(),
  transactionId: z.string().optional(),
});

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("payments.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  if (parsed.data.action === "UPDATE_CONFIG") {
    if (parsed.data.paymentMode === "RAZORPAY" && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)) {
      return NextResponse.json(
        { error: "Cannot activate live Razorpay mode until server env credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are set." },
        { status: 400 }
      );
    }
    const updated = await prisma.siteSettings.update({
      where: { id: "default" },
      data: {
        ...(parsed.data.paymentMode ? { paymentMode: parsed.data.paymentMode } : {}),
        ...(parsed.data.consultationFeeInr !== undefined ? { consultationFeeInr: parsed.data.consultationFeeInr } : {}),
        ...(parsed.data.cancellationPolicy !== undefined ? { cancellationPolicy: parsed.data.cancellationPolicy } : {}),
      },
    });
    await logAudit({
      actorUserId: gate.session.user.id,
      actorLabel: gate.session.user.email,
      action: "payment.config_updated",
      entityType: "SETTINGS",
      metadata: { paymentMode: updated.paymentMode, feeInr: updated.consultationFeeInr },
      severity: "SECURITY",
    });
    return NextResponse.json({ ok: true, config: updated });
  }

  if (parsed.data.action === "RECORD_REFUND" && parsed.data.transactionId) {
    const txRec = await prisma.paymentTransaction.findUnique({ where: { id: parsed.data.transactionId } });
    if (!txRec || txRec.status !== "CAPTURED") {
      return NextResponse.json({ error: "Only captured transactions can be marked refunded." }, { status: 400 });
    }
    const refundReference = `rfnd_${txRec.provider.toLowerCase()}_${crypto.randomBytes(5).toString("hex")}`;
    await prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.update({
        where: { id: txRec.id },
        data: { status: "REFUNDED", refundReference, refundedAt: new Date() },
      });
      await tx.appointment.update({
        where: { id: txRec.appointmentId },
        data: { paymentStatus: "REFUNDED" },
      });
    });
    await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "payment.refunded", entityType: "PAYMENT", entityId: txRec.id, metadata: { refundReference } });
    return NextResponse.json({ ok: true, refundReference });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
