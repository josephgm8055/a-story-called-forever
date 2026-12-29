import { isSupabaseAdminConfigured } from "@/config/env";
import { resolveOptionalHouseholdId } from "@/lib/dal/invitations";
import { getApprovedBlessings, getPublicSiteSettings } from "@/lib/dal/public";
import { jsonError, jsonValidationError, safeJsonResponse } from "@/lib/http/responses";
import { hashClientIdentifier } from "@/lib/security/crypto";
import { enforceRateLimit, getRequestIp } from "@/lib/security/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { blessingSubmitSchema } from "@/lib/validators/backend";

export async function GET() {
  const result = await getApprovedBlessings();
  if (!result.configured) {
    return safeJsonResponse({ configured: false, blessings: [] });
  }
  if (result.error) {
    return jsonError("Unable to load blessings right now.", 500, "DB_ERROR");
  }
  return safeJsonResponse({ configured: true, blessings: result.data });
}

export async function POST(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return jsonError(
      "Supabase backend environment variables are not configured yet.",
      503,
      "BACKEND_UNCONFIGURED",
    );
  }

  const rate = await enforceRateLimit(request, "blessing_submit", 5, 600);
  if (!rate.allowed) {
    return jsonError(
      "Please wait a little while before sharing another blessing.",
      429,
      "RATE_LIMITED",
    );
  }

  const settings = await getPublicSiteSettings();
  if (!settings.data.isBlessingWallOpen) {
    return jsonError(
      "The blessing wall is currently closed to new submissions.",
      403,
      "WALL_CLOSED",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  const parsed = blessingSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  if (parsed.data.website && parsed.data.website.length > 0) {
    return safeJsonResponse({ ok: true, status: "pending" }, 201);
  }

  try {
    const ipHash = hashClientIdentifier(getRequestIp(request), "blessing");
    const householdId = await resolveOptionalHouseholdId(parsed.data.inviteToken);
    const admin = createSupabaseAdminClient();

    const { data, error } = await admin
      .from("blessings")
      .insert({
        household_id: householdId,
        author_name: parsed.data.authorName,
        relationship_label: parsed.data.relationshipLabel ?? null,
        message: parsed.data.message,
        scripture_ref: parsed.data.scriptureRef ?? null,
        status: "pending", // Always pre-moderated before public display
        ip_hash: ipHash,
      })
      .select("id, status, created_at")
      .single();

    if (error) {
      return jsonError("Unable to submit your blessing right now.", 500, "DB_ERROR");
    }

    return safeJsonResponse(
      {
        ok: true,
        blessing: {
          id: data.id,
          status: data.status,
          createdAt: data.created_at,
        },
      },
      201,
    );
  } catch (err) {
    console.error("[blessing-submit-error]", err);
    return jsonError("Unable to submit your blessing right now.", 500, "DB_ERROR");
  }
}
