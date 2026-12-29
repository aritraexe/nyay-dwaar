import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function GET() {
  const gate = await requirePermission("dashboard.read");
  if ("errorResponse" in gate) return gate.errorResponse;

  const [
    newEnquiries,
    totalEnquiries,
    upcomingAppointments,
    totalAppointments,
    openVacancies,
    totalApplications,
    publishedServices,
    draftServices,
    pendingLegalServices,
    publishedArticles,
    pendingLegalArticles,
    pendingTranslations,
    checklistItems,
    paymentsSummary,
    recentAudit,
    unreadNotifications,
  ] = await Promise.all([
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.enquiry.count(),
    prisma.appointment.count({ where: { status: { in: ["REQUESTED", "PENDING_PAYMENT", "CONFIRMED"] } } }),
    prisma.appointment.count(),
    prisma.careerOpportunity.count({ where: { status: "PUBLISHED", isPlaceholder: false } }),
    prisma.careerApplication.count(),
    prisma.legalService.count({ where: { status: "PUBLISHED" } }),
    prisma.legalService.count({ where: { status: "DRAFT" } }),
    prisma.legalService.count({ where: { needsLegalReview: true } }),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.article.count({ where: { needsLegalReview: true } }),
    prisma.translation.count({ where: { status: { in: ["DRAFT_PENDING_REVIEW", "INCOMPLETE", "NEEDS_UPDATE"] } } }),
    prisma.setupChecklistItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.paymentTransaction.groupBy({ by: ["status"], _count: { _all: true }, _sum: { amountPaise: true } }),
    prisma.auditEvent.findMany({ take: 12, orderBy: { createdAt: "desc" } }),
    prisma.notification.findMany({ where: { readAt: null }, take: 8, orderBy: { createdAt: "desc" } }),
  ]);

  const completedChecklist = checklistItems.filter((c) => c.isCompleted).length;

  return NextResponse.json({
    metrics: {
      newEnquiries,
      totalEnquiries,
      upcomingAppointments,
      totalAppointments,
      openVacancies,
      totalApplications,
      publishedServices,
      draftServices,
      pendingLegalServices,
      publishedArticles,
      pendingLegalArticles,
      pendingTranslations,
      checklistCompleted: completedChecklist,
      checklistTotal: checklistItems.length,
    },
    paymentsSummary: paymentsSummary.map((p) => ({
      status: p.status,
      count: p._count._all,
      amountInr: Math.round((p._sum.amountPaise ?? 0) / 100),
    })),
    checklistItems,
    recentAudit,
    unreadNotifications,
  });
}
