import { NextResponse } from "next/server";
import { getPublicEnv } from "@/config/env";
import { requireAdmin } from "@/lib/auth/require-admin";
import { handleAdminError, jsonError, jsonValidationError } from "@/lib/http/responses";
import { generateQrPngBuffer, generateQrSvg } from "@/lib/qr/generate";
import { qrRequestSchema } from "@/lib/validators/backend";

export async function POST(request: Request) {
  try {
    await requireAdmin(["owner", "editor"]);
  } catch (err) {
    return handleAdminError(err);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = qrRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const fullUrl = `${siteUrl}${parsed.data.path}`;

  if (parsed.data.format === "svg") {
    const svg = await generateQrSvg(fullUrl);
    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Disposition": 'attachment; filename="invitation-qr.svg"',
      },
    });
  }

  const png = await generateQrPngBuffer(fullUrl);
  return new NextResponse(new Uint8Array(png), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
      "Content-Disposition": 'attachment; filename="invitation-qr.png"',
    },
  });
}
