import { requireAdmin } from "@/lib/auth/require-admin";
import { listAdminRsvps } from "@/lib/dal/admin";
import { handleAdminError, safeJsonResponse } from "@/lib/http/responses";

export async function GET() {
  try {
    await requireAdmin(["owner", "editor"]);
    const rsvps = await listAdminRsvps();
    return safeJsonResponse({ rsvps });
  } catch (err) {
    return handleAdminError(err);
  }
}
