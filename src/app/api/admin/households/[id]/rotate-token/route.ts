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

    // Derive event scope from assigned events so rotated links keep the right ceremony view
    const { data: assigned } = await admin
      .from("household_event_invites")
      .select("wedding_events(slug, event_type)")
      .eq("household_id", parsedId.data);

    const assignedEvents = (assigned ?? [])
      .map((row) => {
        const ev = row.wedding_events as unknown as { slug: string; event_type: string } | null;
        return ev ? { slug: ev.slug, eventType: ev.event_type } : null;
      })
      .filter((ev): ev is { slug: string; eventType: string } => ev !== null);

    const hasEng = assignedEvents.some(
      (e) => e.eventType === "betrothal" || e.slug.includes("betrothal") || e.slug.includes("engagement"),
    );
    const hasWed = assignedEvents.some(
      (e) => e.eventType === "holy_matrimony" || e.eventType === "reception" || e.slug.includes("matrimony") || e.slug.includes("reception"),
    );
    const derivedScope =
      hasEng && !hasWed ? "engagement" : hasWed && !hasEng ? "wedding" : "both";
    // Pure opaque URL: ceremony scope lives strictly in Supabase, never in the URL.
    const invitePath = `/invite/${rawToken}`;

    const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
    return safeJsonResponse({
      householdId: data.id,
      tokenHint: data.token_hint,
      tokenRotatedAt: data.token_rotated_at,
      inviteScope: derivedScope,
      oneTimeToken: rawToken,
      invitePath,
      inviteUrl: `${siteUrl}${invitePath}`,
    });
  } catch (err) {
    return handleAdminError(err);
  }
}
