import { NextResponse } from "next/server";
import { getAvailableSlotsForDate } from "@/lib/slots";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateIso = searchParams.get("date") ?? "";
  const modeRaw = (searchParams.get("mode") ?? "ONLINE").toUpperCase();
  const advocateId = searchParams.get("advocateId") || null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    return NextResponse.json({ error: "Provide date in YYYY-MM-DD format." }, { status: 400 });
  }
  const mode = modeRaw === "IN_PERSON" ? "IN_PERSON" : "ONLINE";

  const slots = await getAvailableSlotsForDate({ dateIso, mode, advocateId });
  return NextResponse.json({ date: dateIso, mode, timezone: "Asia/Kolkata", slots });
}
