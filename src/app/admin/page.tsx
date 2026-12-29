import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { AdminConsole } from "@/components/admin/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminConsole
      initialUser={{
        id: session.user.id,
        email: session.user.email,
        fullName: session.user.fullName,
        roleKey: session.user.roleKey,
        roleName: session.user.roleName,
        mfaEnabled: session.user.mfaEnabled,
        permissions: Array.from(session.user.permissions),
      }}
    />
  );
}
