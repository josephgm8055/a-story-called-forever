import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnv, isSupabaseConfigured } from "@/config/env.public";

/**
 * Browser-side Supabase client. Uses ONLY the public URL and publishable/anon key.
 * All queries are governed by PostgreSQL Row Level Security.
 */
export function createSupabaseBrowserClient() {
  const env = getPublicEnv();
  if (!isSupabaseConfigured(env)) {
    throw new Error(
      "Supabase public environment variables are not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    );
  }

  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
