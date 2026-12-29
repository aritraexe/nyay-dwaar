import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readPublicMedia } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }
  if (asset.storageKey.startsWith("builtin-")) {
    return NextResponse.redirect(new URL(asset.publicUrl, _request.url), 302);
  }
  try {
    const buf = await readPublicMedia(asset.storageKey);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(buf.length),
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Asset file missing." }, { status: 404 });
  }
}
