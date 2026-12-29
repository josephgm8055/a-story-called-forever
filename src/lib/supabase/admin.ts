import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getServerEnv, isSupabaseAdminConfigured } from "@/config/env";

/**
 * Privileged server-only Supabase client bypassing RLS.
 * ONLY use inside verified server actions, cron routes, or explicitly
 * authorized DAL operations — never import in Client Components.
 */
export function createSupabaseAdminClient() {
  const env = getServerEnv();
  if (!isSupabaseAdminConfigured(env)) {
    throw new Error(
      "Supabase admin environment variables are not configured. Set SUPABASE_SERVICE_ROLE_KEY (server-only) in your runtime environment.",
    );
  }

  return createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
