import { requireAdmin } from "@/lib/auth/require-admin";
import { listAdminAuditLogs } from "@/lib/dal/admin";
import { handleAdminError, safeJsonResponse } from "@/lib/http/responses";

export async function GET() {
  try {
    await requireAdmin(["owner"]);
    const logs = await listAdminAuditLogs(150);
    return safeJsonResponse({ logs });
  } catch (err) {
    return handleAdminError(err);
  }
}
