import { prisma } from "./prisma";

export async function checkRateLimit(params: {
  key: string;
  limit: number;
  windowSeconds: number;
}): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const now = new Date();
  const nextReset = new Date(now.getTime() + params.windowSeconds * 1000);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.rateLimitBucket.findUnique({ where: { key: params.key } });
    if (!existing || existing.resetAt <= now) {
      await tx.rateLimitBucket.upsert({
        where: { key: params.key },
        update: { count: 1, resetAt: nextReset },
        create: { key: params.key, count: 1, resetAt: nextReset },
      });
      return { allowed: true, remaining: Math.max(0, params.limit - 1), resetAt: nextReset };
    }
    if (existing.count >= params.limit) {
      return { allowed: false, remaining: 0, resetAt: existing.resetAt };
    }
    const updated = await tx.rateLimitBucket.update({
      where: { key: params.key },
      data: { count: { increment: 1 } },
    });
    return { allowed: true, remaining: Math.max(0, params.limit - updated.count), resetAt: updated.resetAt };
  });
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}
