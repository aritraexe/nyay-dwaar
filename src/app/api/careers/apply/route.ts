import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateReference } from "@/lib/crypto";
import { savePrivateDocument } from "@/lib/storage";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createAdminNotification, trackAnalyticsEvent } from "@/lib/queries";
import { logAudit } from "@/lib/auth";

const fieldsSchema = z.object({
  opportunityId: z.string().trim().min(1),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(30).optional().default(""),
  currentLocation: z.string().trim().max(120).optional().default(""),
  barEnrolmentInfo: z.string().trim().max(160).optional().default(""),
  coverLetter: z.string().trim().max(4000).optional().default(""),
  consentGiven: z.boolean().refine((v) => v === true, "Privacy acknowledgement is required."),
  websiteHoneypot: z.string().max(0).optional().default(""),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit({ key: `career:${ip}`, limit: 6, windowSeconds: 900 });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many application attempts. Please wait before retrying." }, { status: 429 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Multipart form upload expected." }, { status: 400 });
  }

  const parsed = fieldsSchema.safeParse({
    opportunityId: String(formData.get("opportunityId") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    currentLocation: String(formData.get("currentLocation") ?? ""),
    barEnrolmentInfo: String(formData.get("barEnrolmentInfo") ?? ""),
    coverLetter: String(formData.get("coverLetter") ?? ""),
    consentGiven: formData.get("consentGiven") === "true" || formData.get("consentGiven") === "on",
    websiteHoneypot: String(formData.get("websiteHoneypot") ?? ""),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check required application fields.", fields: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Strictly only allow applying to PUBLISHED non-placeholder opportunities that haven't passed deadline
  const opp = await prisma.careerOpportunity.findFirst({
    where: { id: parsed.data.opportunityId, status: "PUBLISHED", isPlaceholder: false },
  });
  if (!opp) {
    return NextResponse.json({ error: "This position is not currently open for applications." }, { status: 404 });
  }
  if (opp.applicationDeadline && opp.applicationDeadline < new Date()) {
    return NextResponse.json({ error: "The application deadline for this role has passed." }, { status: 409 });
  }

  const resumeFile = formData.get("resume");
  if (!(resumeFile instanceof File) || resumeFile.size === 0) {
    return NextResponse.json({ error: "Please attach your résumé (PDF, DOC, or DOCX, max 5 MB)." }, { status: 400 });
  }

  let savedResume;
  try {
    savedResume = await savePrivateDocument(resumeFile);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Invalid résumé upload." }, { status: 400 });
  }

  const supportFile = formData.get("supportingDoc");
  let savedSupport: Awaited<ReturnType<typeof savePrivateDocument>> | null = null;
  if (supportFile instanceof File && supportFile.size > 0) {
    try {
      savedSupport = await savePrivateDocument(supportFile);
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : "Invalid supporting document." }, { status: 400 });
    }
  }

  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const retentionUntil = new Date(Date.now() + (settings?.applicantRetentionDays ?? 365) * 86400 * 1000);
  const referenceNumber = generateReference("APP");

  const appRecord = await prisma.$transaction(async (tx) => {
    const resumeDoc = await tx.privateDocument.create({
      data: { ...savedResume, purpose: "CAREER_RESUME", retentionUntil },
    });
    const supportDoc = savedSupport
      ? await tx.privateDocument.create({
          data: { ...savedSupport, purpose: "SUPPORTING_DOC", retentionUntil },
        })
      : null;

    return tx.careerApplication.create({
      data: {
        referenceNumber,
        opportunityId: opp.id,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || "",
        currentLocation: parsed.data.currentLocation || "",
        barEnrolmentInfo: parsed.data.barEnrolmentInfo || "",
        coverLetter: parsed.data.coverLetter || "",
        resumeDocId: resumeDoc.id,
        supportingDocId: supportDoc?.id ?? null,
        consentGiven: parsed.data.consentGiven,
        retentionUntil,
      },
    });
  });

  await createAdminNotification({
    title: `Career Application ${referenceNumber}`,
    message: `${parsed.data.fullName} applied for ${opp.title}.`,
    link: `/admin/careers`,
  });

  await logAudit({
    actorLabel: "public",
    action: "career.application_received",
    entityType: "CAREER_APPLICATION",
    entityId: appRecord.id,
    ipAddress: ip,
    metadata: { referenceNumber, opportunitySlug: opp.slug },
  });

  await trackAnalyticsEvent({
    eventName: "CAREER_APPLIED",
    path: `/careers/${opp.slug}`,
    entitySlug: opp.slug,
  });

  return NextResponse.json(
    {
      ok: true,
      referenceNumber,
      message: "Your application and résumé have been securely stored. Thank you for applying.",
    },
    { status: 201 }
  );
}
