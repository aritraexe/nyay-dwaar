import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { escapeCsvCell } from "@/lib/validation";

export async function GET(request: Request) {
  const gate = await requirePermission("analytics.read");
  if ("errorResponse" in gate) return gate.errorResponse;

  const { searchParams } = new URL(request.url);
  const days = Math.min(365, Math.max(7, Number(searchParams.get("days") || 30)));
  const format = searchParams.get("format") || "json";
  const since = new Date(Date.now() - days * 86400 * 1000);

  const [eventCounts, topServices, enquiriesByStatus, appointmentsByMode, appsByStatus] = await Promise.all([
    prisma.analyticsEvent.groupBy({
      by: ["eventName"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["entitySlug"],
      where: { eventName: "SERVICE_VIEW", entitySlug: { not: null }, createdAt: { gte: since } },
      _count: { _all: true },
      orderBy: { _count: { entitySlug: "desc" } },
      take: 10,
    }),
    prisma.enquiry.groupBy({ by: ["status"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
    prisma.appointment.groupBy({ by: ["mode"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
    prisma.careerApplication.groupBy({ by: ["status"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
  ]);

  if (format === "csv") {
    const rows = [
      ["Metric", "Bucket", "Count"].join(","),
      ...eventCounts.map((e) => [escapeCsvCell("Event"), escapeCsvCell(e.eventName), e._count._all].join(",")),
      ...enquiriesByStatus.map((e) => [escapeCsvCell("Enquiry Status"), escapeCsvCell(e.status), e._count._all].join(",")),
      ...appointmentsByMode.map((e) => [escapeCsvCell("Appointment Mode"), escapeCsvCell(e.mode), e._count._all].join(",")),
    ];
    return new NextResponse(rows.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="nyay-dwaar-analytics-${days}d.csv"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return NextResponse.json({
    rangeDays: days,
    events: eventCounts.map((e) => ({ name: e.eventName, count: e._count._all })),
    topServices: topServices.map((s) => ({ slug: s.entitySlug, count: s._count._all })),
    enquiriesByStatus: enquiriesByStatus.map((e) => ({ status: e.status, count: e._count._all })),
    appointmentsByMode: appointmentsByMode.map((a) => ({ mode: a.mode, count: a._count._all })),
    applicationsByStatus: appsByStatus.map((a) => ({ status: a.status, count: a._count._all })),
  });
}
