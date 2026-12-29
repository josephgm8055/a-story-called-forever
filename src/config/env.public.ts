const PLACEHOLDER_PREFIX = "PLACEHOLDER_";

export interface PublicEnv {
  NEXT_PUBLIC_SITE_URL: string;
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  NEXT_PUBLIC_TURNSTILE_SITE_KEY?: string;
}

export const isNonPlaceholderValue = (value: string | undefined): value is string =>
  typeof value === "string" &&
  value.trim().length > 0 &&
  !value.startsWith(PLACEHOLDER_PREFIX);

export function isValidHttpsOrLocalUrl(value: string | undefined): value is string {
  if (!isNonPlaceholderValue(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.hostname === "localhost";
  } catch {
    return false;
  }
}

/**
 * Zero-dependency public environment reader safe for Client Components.
 * Keeps `zod` and server-only environment variable schemas completely out of browser bundles.
 */
export function getPublicEnv(): PublicEnv {
  const rawSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const siteUrl = isValidHttpsOrLocalUrl(rawSite) ? rawSite : "http://localhost:3000";

  return {
    NEXT_PUBLIC_SITE_URL: siteUrl,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  };
}

export function isSupabaseConfigured(
  env: Pick<
    PublicEnv,
    "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
  > = getPublicEnv(),
): boolean {
  return (
    isValidHttpsOrLocalUrl(env.NEXT_PUBLIC_SUPABASE_URL) &&
    isNonPlaceholderValue(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  );
}
