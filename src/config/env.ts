import { z } from "zod";

const PLACEHOLDER_PREFIX = "PLACEHOLDER_";

const isNonPlaceholderValue = (value: string | undefined): value is string =>
  typeof value === "string" && value.trim().length > 0 && !value.startsWith(PLACEHOLDER_PREFIX);

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().optional(),
});

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  INVITE_TOKEN_PEPPER: z.string().optional(),
  CRON_SECRET: z.string().optional(),
  IP_HASH_SALT: z.string().optional(),
  ENFORCE_ADMIN_MFA: z.enum(["true", "false", ""]).optional(),
  AI_PORTRAIT_PROVIDER: z.enum(["gemini", "openai", "fal", "replicate", ""]).optional(),
  AI_PORTRAIT_API_KEY: z.string().optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM_ADDRESS: z.string().optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getPublicEnv(): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  });
}

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    INVITE_TOKEN_PEPPER: process.env.INVITE_TOKEN_PEPPER,
    CRON_SECRET: process.env.CRON_SECRET,
    IP_HASH_SALT: process.env.IP_HASH_SALT,
    ENFORCE_ADMIN_MFA: process.env.ENFORCE_ADMIN_MFA,
    AI_PORTRAIT_PROVIDER: process.env.AI_PORTRAIT_PROVIDER,
    AI_PORTRAIT_API_KEY: process.env.AI_PORTRAIT_API_KEY,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_FROM_ADDRESS: process.env.EMAIL_FROM_ADDRESS,
  });
}

export function isValidHttpsOrLocalUrl(value: string | undefined): value is string {
  if (!isNonPlaceholderValue(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.hostname === "localhost";
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(env: Pick<
  PublicEnv,
  "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
> = getPublicEnv()): boolean {
  return (
    isValidHttpsOrLocalUrl(env.NEXT_PUBLIC_SUPABASE_URL) &&
    isNonPlaceholderValue(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  );
}

export function isSupabaseAdminConfigured(env: ServerEnv = getServerEnv()): boolean {
  return isSupabaseConfigured(env) && isNonPlaceholderValue(env.SUPABASE_SERVICE_ROLE_KEY);
}

export function isTurnstileConfigured(env: ServerEnv = getServerEnv()): boolean {
  return (
    isNonPlaceholderValue(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) &&
    isNonPlaceholderValue(env.TURNSTILE_SECRET_KEY)
  );
}

export function isAiPortraitConfigured(env: ServerEnv = getServerEnv()): boolean {
  return (
    isNonPlaceholderValue(env.AI_PORTRAIT_PROVIDER) &&
    isNonPlaceholderValue(env.AI_PORTRAIT_API_KEY)
  );
}

export function isUpstashConfigured(env: ServerEnv = getServerEnv()): boolean {
  return (
    isValidHttpsOrLocalUrl(env.UPSTASH_REDIS_REST_URL) &&
    isNonPlaceholderValue(env.UPSTASH_REDIS_REST_TOKEN)
  );
}

export function isEmailConfigured(env: ServerEnv = getServerEnv()): boolean {
  return (
    isNonPlaceholderValue(env.RESEND_API_KEY) &&
    isNonPlaceholderValue(env.EMAIL_FROM_ADDRESS)
  );
}
