import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readPrivateDocument } from "@/lib/storage";
import { logAudit, requirePermission } from "@/lib/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requirePermission("documents.private");
  if ("errorResponse" in gate) return gate.errorResponse;

  const { id } = await context.params;
  const doc = await prisma.privateDocument.findUnique({ where: { id } });
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  try {
    const buf = await readPrivateDocument(doc.storageKey);
    await logAudit({
      actorUserId: gate.session.user.id,
      actorLabel: gate.session.user.email,
      action: "document.private_download",
      entityType: "PRIVATE_DOCUMENT",
      entityId: doc.id,
      severity: "SECURITY",
      metadata: { purpose: doc.purpose, filename: doc.originalName },
    });

    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(buf.length),
        "Content-Disposition": `attachment; filename="${doc.originalName.replace(/"/g, "")}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store, private",
      },
    });
  } catch {
    return NextResponse.json({ error: "File unavailable in private storage." }, { status: 404 });
  }
}
