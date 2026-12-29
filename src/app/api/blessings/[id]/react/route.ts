import { z } from "zod";
import { isSupabaseAdminConfigured } from "@/config/env";
import { jsonError, safeJsonResponse } from "@/lib/http/responses";
import { hashClientIdentifier } from "@/lib/security/crypto";
import { enforceRateLimit, getRequestIp } from "@/lib/security/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const uuidSchema = z.uuid();

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseAdminConfigured()) {
    return jsonError(
      "Supabase backend environment variables are not configured yet.",
      503,
      "BACKEND_UNCONFIGURED",
    );
  }

  const rate = await enforceRateLimit(request, "blessing_react", 30, 60);
  if (!rate.allowed) {
    return jsonError("Too many reactions. Please slow down.", 429, "RATE_LIMITED");
  }

  const { id } = await params;
  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    return jsonError("Invalid blessing identifier.", 400, "INVALID_ID");
  }

  try {
    const reactorSource = `${getRequestIp(request)}|${request.headers.get("user-agent") ?? ""}`;
    const reactorHash = hashClientIdentifier(reactorSource, "amen");
    const admin = createSupabaseAdminClient();

    const { data, error } = await admin.rpc("toggle_blessing_reaction", {
      p_blessing_id: parsedId.data,
      p_reactor_hash: reactorHash,
    });

    if (error) {
      if (error.message.includes("BLESSING_NOT_FOUND")) {
        return jsonError("Blessing not found.", 404, "NOT_FOUND");
      }
      return jsonError("Unable to update reaction.", 500, "DB_ERROR");
    }

    return safeJsonResponse({ ok: true, result: data });
  } catch (err) {
    console.error("[blessing-react-error]", err);
    return jsonError("Unable to update reaction.", 500, "DB_ERROR");
  }
}
