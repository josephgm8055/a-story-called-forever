import { isSupabaseAdminConfigured } from "@/config/env";
import { getInvitationByRawToken } from "@/lib/dal/invitations";
import { jsonError, jsonValidationError, safeJsonResponse } from "@/lib/http/responses";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { invitationTokenSchema } from "@/lib/validators/backend";
import { z } from "zod";

const verifyBodySchema = z.object({
  token: invitationTokenSchema,
});

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return jsonError(
      "Supabase backend environment variables are not configured yet.",
      503,
      "BACKEND_UNCONFIGURED",
    );
  }

  const rate = await enforceRateLimit(request, "invite_verify", 20, 300);
  if (!rate.allowed) {
    return jsonError(
      "Too many verification attempts. Please wait a few minutes.",
      429,
      "RATE_LIMITED",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = verifyBodySchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const result = await getInvitationByRawToken(parsed.data.token);
  if (result.status === "unconfigured") {
    return jsonError("Backend is not configured.", 503, "BACKEND_UNCONFIGURED");
  }
  if (result.status === "invalid") {
    return jsonError(
      "We could not find an active invitation matching that link.",
      404,
      "INVALID_TOKEN",
    );
  }
  if (result.status === "error") {
    return jsonError(result.message, 500, "LOOKUP_FAILED");
  }

  return safeJsonResponse({ invitation: result.invitation });
}
