import { z } from "zod";
import { getPublicEnv } from "@/config/env";
import { logAuditEvent, requireAdmin } from "@/lib/auth/require-admin";
import { handleAdminError, jsonError, safeJsonResponse } from "@/lib/http/responses";
import {
  generateInvitationToken,
  getTokenHint,
  hashInvitationToken,
} from "@/lib/security/crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const uuidSchema = z.uuid();

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let actor;
  try {
    actor = await requireAdmin(["owner", "editor"]);
  } catch (err) {
    return handleAdminError(err);
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid household identifier.", 400, "INVALID_ID");
  }

  try {
    const rawToken = generateInvitationToken();
    const tokenHash = hashInvitationToken(rawToken);
    const tokenHint = getTokenHint(rawToken);

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("households")
      .update({
        token_hash: tokenHash,
        token_hint: tokenHint,
        token_rotated_at: new Date().toISOString(),
      })
      .eq("id", parsedId.data)
      .select("id, token_hint, token_rotated_at")
      .maybeSingle();

    if (error || !data) {
      return jsonError("Household not found.", 404, "NOT_FOUND");
    }

    await logAuditEvent({
      actor,
      action: "household.rotate_token",
      entityType: "household",
      entityId: parsedId.data,
      metadata: { tokenHint },
    });

    const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
    return safeJsonResponse({
      householdId: data.id,
      tokenHint: data.token_hint,
      tokenRotatedAt: data.token_rotated_at,
      oneTimeToken: rawToken,
      invitePath: `/invite/${rawToken}`,
      inviteUrl: `${siteUrl}/invite/${rawToken}`,
    });
  } catch (err) {
    return handleAdminError(err);
  }
}
