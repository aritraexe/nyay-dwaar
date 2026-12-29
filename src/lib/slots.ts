import { prisma } from "./prisma";

export interface SlotOption {
  startIso: string;
  endIso: string;
  labelLocal: string;
  available: boolean;
  reason?: string;
}

function parseHHMM(time: string): { h: number; m: number } {
  const [h, m] = time.split(":").map(Number);
  return { h: Number.isFinite(h) ? h : 10, m: Number.isFinite(m) ? m : 0 };
}

// Convert a wall-clock YYYY-MM-DD + HH:mm in IST (+05:30) or UTC to Date
function wallClockToUtc(dateIso: string, hh: number, mm: number, timezone: string): Date {
  const offset = timezone === "UTC" ? "Z" : "+05:30";
  const pad = (n: number) => String(n).padStart(2, "0");
  return new Date(`${dateIso}T${pad(hh)}:${pad(mm)}:00${offset}`);
}

export function makeActiveSlotKey(advocateId: string | null | undefined, slotStartIso: string): string {
  const normalized = new Date(slotStartIso);
  normalized.setUTCSeconds(0, 0);
  return `${advocateId || "general-pool"}:${normalized.toISOString()}`;
}

export async function getAvailableSlotsForDate(params: {
  dateIso: string; // YYYY-MM-DD
  mode: "ONLINE" | "IN_PERSON";
  advocateId?: string | null;
}): Promise<SlotOption[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(params.dateIso)) return [];

  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const timezone = settings?.defaultTimezone || "Asia/Kolkata";
  const minAdvanceMs = (settings?.minAdvanceHours ?? 4) * 3600 * 1000;
  const maxAdvanceDays = settings?.maxAdvanceDays ?? 30;
  const bufferMinutes = settings?.bookingBufferMinutes ?? 15;

  const targetDayDate = new Date(`${params.dateIso}T00:00:00+05:30`);
  if (Number.isNaN(targetDayDate.getTime())) return [];

  const now = new Date();
  const maxDate = new Date(now.getTime() + maxAdvanceDays * 86400 * 1000);
  if (targetDayDate > maxDate) return [];

  const exception = await prisma.availabilityException.findFirst({
    where: { dateIso: params.dateIso },
  });
  if (exception?.isClosed) return [];

  const dow = new Date(`${params.dateIso}T12:00:00+05:30`).getUTCDay();
  const rules = await prisma.availabilityRule.findMany({
    where: {
      dayOfWeek: dow,
      isActive: true,
      OR: [{ advocateId: params.advocateId || null }, { advocateId: null }],
    },
  });

  // Prefer advocate-specific rule if present, else fallback to general pool rule
  const activeRule =
    (params.advocateId ? rules.find((r) => r.advocateId === params.advocateId) : undefined) ??
    rules.find((r) => r.advocateId === null);

  if (!activeRule) return [];
  if (activeRule.mode !== "HYBRID" && activeRule.mode !== params.mode) return [];

  const startClock = parseHHMM(exception?.startTime || activeRule.startTime);
  const endClock = parseHHMM(exception?.endTime || activeRule.endTime);
  const durationMin = activeRule.slotMinutes || settings?.defaultSlotMinutes || 45;
  const stepMin = durationMin + bufferMinutes;

  const dayStartUtc = wallClockToUtc(params.dateIso, startClock.h, startClock.m, timezone);
  const dayEndUtc = wallClockToUtc(params.dateIso, endClock.h, endClock.m, timezone);

  // Fetch already booked active appointments overlapping this day window
  const existing = await prisma.appointment.findMany({
    where: {
      activeSlotKey: { not: null },
      OR: params.advocateId ? [{ advocateId: params.advocateId }] : [{ advocateId: null }],
      slotStartIso: {
        gte: new Date(dayStartUtc.getTime() - 86400000).toISOString(),
        lte: new Date(dayEndUtc.getTime() + 86400000).toISOString(),
      },
    },
    select: { activeSlotKey: true },
  });
  const bookedKeys = new Set(existing.map((e) => e.activeSlotKey));

  const formatter = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: timezone,
  });

  const slots: SlotOption[] = [];
  for (let t = dayStartUtc.getTime(); t + durationMin * 60000 <= dayEndUtc.getTime(); t += stepMin * 60000) {
    const start = new Date(t);
    start.setUTCSeconds(0, 0);
    const end = new Date(start.getTime() + durationMin * 60000);
    const slotKey = makeActiveSlotKey(params.advocateId, start.toISOString());
    const tooSoon = start.getTime() < now.getTime() + minAdvanceMs;
    const isBooked = bookedKeys.has(slotKey);

    slots.push({
      startIso: start.toISOString(),
      endIso: end.toISOString(),
      labelLocal: `${formatter.format(start)} – ${formatter.format(end)}`,
      available: !tooSoon && !isBooked,
      reason: isBooked ? "Already booked" : tooSoon ? "Past minimum notice window" : undefined,
    });
  }

  return slots;
}
