import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { deleteStoredFile, savePublicMedia } from "@/lib/storage";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";

export async function GET(request: Request) {
  const gate = await requirePermission("media.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const category = searchParams.get("category") || "";

  const assets = await prisma.mediaAsset.findMany({
    where: {
      ...(category && category !== "ALL" ? { category } : {}),
      ...(q ? { OR: [{ filename: { contains: q } }, { altText: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ assets });
}

export async function POST(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("media.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Multipart upload expected." }, { status: 400 });

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Select a PNG, JPEG, or WebP file." }, { status: 400 });
  }
  const altText = String(formData.get("altText") ?? "").trim().slice(0, 300);
  const category = String(formData.get("category") ?? "GENERAL").toUpperCase();

  let saved;
  try {
    saved = await savePublicMedia(file);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Upload rejected." }, { status: 400 });
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: saved.filename,
      storageKey: saved.storageKey,
      mimeType: saved.mimeType,
      sizeBytes: saved.sizeBytes,
      altText,
      category,
      originSource: "CLIENT_UPLOAD",
      isProvisional: false,
      licenseNote: "Uploaded via Nyay Dwaar Media Library.",
      publicUrl: "pending",
    },
  });
  const updated = await prisma.mediaAsset.update({
    where: { id: asset.id },
    data: { publicUrl: `/api/media/${asset.id}` },
  });

  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "media.uploaded", entityType: "MEDIA", entityId: asset.id, metadata: { filename: saved.filename, sizeBytes: saved.sizeBytes } });
  return NextResponse.json({ ok: true, asset: updated }, { status: 201 });
}

const patchSchema = z.object({ id: z.string(), altText: z.string().max(300), category: z.string().optional(), caption: z.string().max(300).optional() });
export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("media.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  const updated = await prisma.mediaAsset.update({
    where: { id: parsed.data.id },
    data: { altText: parsed.data.altText, ...(parsed.data.category ? { category: parsed.data.category } : {}), ...(parsed.data.caption !== undefined ? { caption: parsed.data.caption } : {}) },
  });
  return NextResponse.json({ ok: true, asset: updated });
}

export async function DELETE(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("media.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "";
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  if (asset.storageKey.startsWith("builtin-")) {
    return NextResponse.json({ error: "Built-in baseline assets cannot be deleted; upload a replacement instead." }, { status: 400 });
  }
  await deleteStoredFile(asset.storageKey, false);
  await prisma.mediaAsset.delete({ where: { id } });
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "media.deleted", entityType: "MEDIA", entityId: id });
  return NextResponse.json({ ok: true });
}
