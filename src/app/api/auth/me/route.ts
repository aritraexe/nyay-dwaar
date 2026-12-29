import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      roleKey: session.user.roleKey,
      roleName: session.user.roleName,
      mfaEnabled: session.user.mfaEnabled,
      permissions: Array.from(session.user.permissions),
    },
  });
}
