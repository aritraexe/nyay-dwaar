import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateReference } from "@/lib/crypto";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { enquirySchema } from "@/lib/validation";
import { createAdminNotification, trackAnalyticsEvent } from "@/lib/queries";
import { logAudit } from "@/lib/auth";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit({ key: `enquiry:${ip}`, limit: 10, windowSeconds: 600 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Submission rate limit reached. Please wait a few minutes before sending another enquiry." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fields: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.serviceId) {
    const exists = await prisma.legalService.findFirst({ where: { id: d.serviceId, status: "PUBLISHED" }, select: { id: true } });
    if (!exists) {
      return NextResponse.json({ error: "Selected legal service is not available." }, { status: 400 });
    }
  }

  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const retentionDays = settings?.enquiryRetentionDays ?? 730;
  const retentionUntil = new Date(Date.now() + retentionDays * 86400 * 1000);
  const referenceNumber = generateReference("ENQ");

  const enquiry = await prisma.$transaction(async (tx) => {
    const created = await tx.enquiry.create({
      data: {
        referenceNumber,
        sourceType: d.sourceType,
        serviceId: d.serviceId || null,
        fullName: d.fullName,
        email: d.email.toLowerCase(),
        phone: d.phone || "",
        city: d.city || "",
        preferredContact: d.preferredContact,
        preferredLocale: d.preferredLocale,
        subject: d.subject,
        message: d.message,
        consentGiven: d.consentGiven,
        status: "NEW",
        retentionUntil,
      },
    });
    await tx.enquiryEvent.create({
      data: {
        enquiryId: created.id,
        eventType: "CREATED",
        detail: `Submitted via public ${d.sourceType.toLowerCase()} form (${d.preferredLocale}).`,
      },
    });
    return created;
  });

  await createAdminNotification({
    title: `New Enquiry ${referenceNumber}`,
    message: `${d.fullName} submitted an enquiry: ${d.subject.slice(0, 80)}`,
    link: `/admin/enquiries?ref=${referenceNumber}`,
  });

  await logAudit({
    actorLabel: "public",
    action: "enquiry.created",
    entityType: "ENQUIRY",
    entityId: enquiry.id,
    ipAddress: ip,
    metadata: { referenceNumber, sourceType: d.sourceType, hasService: Boolean(d.serviceId) },
  });

  await trackAnalyticsEvent({
    eventName: "ENQUIRY_SUBMITTED",
    path: "/contact",
    locale: d.preferredLocale,
  });

  return NextResponse.json(
    {
      ok: true,
      referenceNumber,
      message: "Your enquiry has been securely recorded. Please keep this reference number for follow-up.",
    },
    { status: 201 }
  );
}
