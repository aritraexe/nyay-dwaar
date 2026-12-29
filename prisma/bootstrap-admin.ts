import crypto from "crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

async function main() {
  const email = (process.env.INITIAL_ADMIN_EMAIL ?? "").trim().toLowerCase();
  const fullName = (process.env.INITIAL_ADMIN_NAME ?? "Super Administrator").trim();
  const password = process.env.INITIAL_ADMIN_PASSWORD ?? "";

  if (!email || !password) {
    console.error(
      "Usage: INITIAL_ADMIN_EMAIL=you@domain INITIAL_ADMIN_PASSWORD='StrongPassword!' npm run db:bootstrap-admin"
    );
    process.exit(1);
  }
  if (password.length < 12) {
    console.error("Refusing weak password: INITIAL_ADMIN_PASSWORD must be at least 12 characters.");
    process.exit(1);
  }

  const role = await prisma.role.findUnique({ where: { key: "SUPER_ADMIN" } });
  if (!role) {
    console.error("SUPER_ADMIN role missing. Run `npm run db:seed` first.");
    process.exit(1);
  }

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      fullName,
      passwordHash: hashPassword(password),
      roleId: role.id,
      isActive: true,
      failedLoginCount: 0,
      lockedUntil: null,
    },
    create: {
      email,
      fullName,
      passwordHash: hashPassword(password),
      roleId: role.id,
      isActive: true,
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorUserId: user.id,
      actorLabel: "cli:bootstrap-admin",
      action: "auth.bootstrap_super_admin",
      entityType: "USER",
      entityId: user.id,
      severity: "SECURITY",
      metadata: JSON.stringify({ email: user.email }),
    },
  });

  console.log(`Bootstrapped SUPER_ADMIN account: ${user.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
