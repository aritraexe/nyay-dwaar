import { spawnSync } from "node:child_process";
import { platform } from "node:os";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const databaseUrl = process.env.DATABASE_URL ?? "file:./dev.db";
const normalizedUrl = databaseUrl.toLowerCase();
let schema;

if (normalizedUrl.startsWith("file:")) {
  schema = "prisma/schema.prisma";
} else if (
  normalizedUrl.startsWith("postgresql://") ||
  normalizedUrl.startsWith("postgres://")
) {
  schema = "prisma/schema.postgres.prisma";
} else {
  throw new Error(
    "Unsupported DATABASE_URL protocol. Use file: for SQLite or postgres:// / postgresql:// for PostgreSQL.",
  );
}

console.log(`Generating Prisma Client using ${schema}`);

const result = spawnSync(
  "npx",
  ["prisma", "generate", "--schema", schema],
  {
    stdio: "inherit",
    shell: platform() === "win32",
  },
);

if (result.error) {
  throw result.error;
}

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
