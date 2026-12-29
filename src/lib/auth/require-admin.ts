import "server-only";
import { getServerEnv, isSupabaseAdminConfigured, isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminRole = "owner" | "editor" | "moderator";

export interface AuthenticatedAdmin {
  userId: string;
  email: string | null;
  role: AdminRole;
  displayName: string;
  aal: "aal1" | "aal2" | null;
}

export class AdminAuthError extends Error {
  readonly status: number;
  readonly code:
    | "UNCONFIGURED"
    | "UNAUTHENTICATED"
    | "FORBIDDEN"
    | "MFA_REQUIRED";

  constructor(
    code: AdminAuthError["code"],
    message: string,
    status: number,
  ) {
    super(message);
    this.name = "AdminAuthError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Verifies the caller's live Supabase Auth session (`getUser()`, never trusting cookie-only
 * `getSession()`), checks membership in `public.admin_users`, and inspects MFA assurance level.
 */
export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  const env = getServerEnv();
  if (!isSupabaseConfigured(env)) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  const { data: adminRow, error: roleError } = await supabase
    .from("admin_users")
    .select("user_id, role, display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError || !adminRow) return null;

  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const aal = normalizeAal(aalData?.currentLevel);

  return {
    userId: user.id,
    email: user.email ?? null,
    role: adminRow.role as AdminRole,
    displayName: adminRow.display_name,
    aal,
  };
}

function normalizeAal(level: string | null | undefined): "aal1" | "aal2" | null {
  if (level === "aal2") return "aal2";
  if (level === "aal1") return "aal1";
  return null;
}

/**
 * Enforces authentication, explicit `admin_users` RBAC membership, and optional TOTP MFA
 * (`ENFORCE_ADMIN_MFA=true`) inside every protected Server Component, Action, and Route Handler.
 */
export async function requireAdmin(
  allowedRoles: readonly AdminRole[] = ["owner", "editor", "moderator"],
): Promise<AuthenticatedAdmin> {
  const env = getServerEnv();
  if (!isSupabaseConfigured(env)) {
    throw new AdminAuthError(
      "UNCONFIGURED",
      "Supabase environment variables are not configured yet.",
      503,
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new AdminAuthError(
      "UNAUTHENTICATED",
      "Please sign in to access the administration dashboard.",
      401,
    );
  }

  const { data: adminRow, error: roleError } = await supabase
    .from("admin_users")
    .select("user_id, role, display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError || !adminRow) {
    throw new AdminAuthError(
      "FORBIDDEN",
      "Your account is not authorized for wedding administration.",
      403,
    );
  }

  const role = adminRow.role as AdminRole;
  if (!allowedRoles.includes(role)) {
    throw new AdminAuthError(
      "FORBIDDEN",
      "Your role does not have permission to perform this action.",
      403,
    );
  }

  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const aal = normalizeAal(aalData?.currentLevel);

  if (env.ENFORCE_ADMIN_MFA === "true" && aal !== "aal2") {
    throw new AdminAuthError(
      "MFA_REQUIRED",
      "Two-factor authentication (TOTP) is required to access administration controls.",
      403,
    );
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    role,
    displayName: adminRow.display_name,
    aal,
  };
}

/**
 * Records an immutable audit event using the privileged server client.
 */
export async function logAuditEvent(params: {
  actor: AuthenticatedAdmin;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  if (!isSupabaseAdminConfigured()) return;
  try {
    const admin = createSupabaseAdminClient();
    await admin.from("audit_logs").insert({
      actor_user_id: params.actor.userId,
      actor_role: params.actor.role,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Do not leak audit internals; callers handle critical operations cleanly.
  }
}
