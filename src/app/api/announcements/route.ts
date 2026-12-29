import { getActiveAnnouncements } from "@/lib/dal/public";
import { jsonError, safeJsonResponse } from "@/lib/http/responses";

export async function GET() {
  const result = await getActiveAnnouncements();
  if (!result.configured) {
    return safeJsonResponse({ configured: false, announcements: [] });
  }
  if (result.error) {
    return jsonError("Unable to load announcements right now.", 500, "DB_ERROR");
  }
  return safeJsonResponse({
    configured: true,
    announcements: result.data,
  });
}
