import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, getCurrentSession, logAudit, verifySameOrigin } from "@/lib/auth";

export async function POST() {
  if (!(await verifySameOrigin())) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const session = await getCurrentSession();
  if (session) {
    await prisma.session.deleteMany({ where: { id: session.sessionId } });
    await logAudit({
      actorUserId: session.user.id,
      actorLabel: session.user.email,
      action: "auth.logout",
      entityType: "SESSION",
      entityId: session.sessionId,
    });
  }
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
