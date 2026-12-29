import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signSandboxCheckout, verifyCheckoutSignature } from "@/lib/payments";
import { logAudit } from "@/lib/auth";
import crypto from "crypto";

const confirmSchema = z.object({
  paymentReference: z.string().trim().min(6),
  outcome: z.enum(["CAPTURED", "FAILED"]).default("CAPTURED"),
});

// Sandbox-ONLY simulated checkout settlement for QA verification.
// Explicitly refuses to run when paymentMode is RAZORPAY/LIVE.
export async function POST(request: Request) {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  if (settings?.paymentMode !== "SANDBOX") {
    return NextResponse.json({ error: "Sandbox checkout is not active." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = confirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid sandbox confirmation request." }, { status: 400 });
  }

  const txRec = await prisma.paymentTransaction.findUnique({
    where: { referenceNumber: parsed.data.paymentReference },
  });
  if (!txRec || txRec.provider !== "SANDBOX" || txRec.mode !== "SANDBOX" || !txRec.providerOrderId) {
    return NextResponse.json({ error: "Sandbox transaction not found." }, { status: 404 });
  }

  if (txRec.status === "CAPTURED" || txRec.status === "REFUNDED") {
    return NextResponse.json({ ok: true, idempotent: true, status: txRec.status });
  }

  const simulatedPaymentId = `pay_sbx_${crypto.randomBytes(6).toString("hex")}`;
  const signature = signSandboxCheckout(txRec.providerOrderId, simulatedPaymentId);
  const valid = verifyCheckoutSignature({
    provider: "SANDBOX",
    providerOrderId: txRec.providerOrderId,
    providerPaymentId: simulatedPaymentId,
    signature,
  });

  if (!valid) {
    return NextResponse.json({ error: "Signature verification failed." }, { status: 400 });
  }

  const finalStatus = parsed.data.outcome;
  await prisma.$transaction(async (tx) => {
    await tx.paymentTransaction.update({
      where: { id: txRec.id },
      data: {
        providerPaymentId: simulatedPaymentId,
        status: finalStatus,
        verifiedAt: new Date(),
        failureReason: finalStatus === "FAILED" ? "Simulated sandbox decline." : null,
      },
    });
    await tx.appointment.update({
      where: { id: txRec.appointmentId },
      data: {
        paymentStatus: finalStatus === "CAPTURED" ? "PAID" : "FAILED",
        status: finalStatus === "CAPTURED" ? "CONFIRMED" : "PENDING_PAYMENT",
      },
    });
  });

  await logAudit({
    actorLabel: "sandbox:checkout",
    action: "payment.sandbox_settled",
    entityType: "PAYMENT",
    entityId: txRec.id,
    metadata: { paymentReference: txRec.referenceNumber, status: finalStatus },
  });

  return NextResponse.json({
    ok: true,
    sandboxOnly: true,
    paymentReference: txRec.referenceNumber,
    providerPaymentId: simulatedPaymentId,
    status: finalStatus,
  });
}
