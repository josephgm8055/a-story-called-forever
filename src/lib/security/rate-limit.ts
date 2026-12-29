import "server-only";
import { getServerEnv, isSupabaseAdminConfigured, isUpstashConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { hashClientIdentifier } from "@/lib/security/crypto";

export interface RateLimitResult {
  allowed: boolean;
  backend: "upstash" | "postgres" | "unavailable";
}

/**
 * Extracts the client IP from standard reverse-proxy headers (Vercel / Cloudflare).
 * Falls back to a constant sentinel when running locally without proxy headers.
 */
export function getRequestIp(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for");
  if (vercelIp) {
    const first = vercelIp.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return "0.0.0.0";
}

/**
 * Distributed rate limiter using Upstash Redis REST API when configured,
 * otherwise falling back to the atomic PostgreSQL `check_rate_limit` RPC.
 */
export async function enforceRateLimit(
  request: Request,
  bucketName: string,
  limit: number,
  windowSeconds: number,
  subjectKey?: string,
): Promise<RateLimitResult> {
  const env = getServerEnv();
  const upstashReady = isUpstashConfigured(env);
  const supabaseReady = isSupabaseAdminConfigured(env);
  if (!upstashReady && !supabaseReady) {
    return {
      allowed: process.env.NODE_ENV !== "production",
      backend: "unavailable",
    };
  }

  const rawIdentity = subjectKey ?? getRequestIp(request);
  const hashedIdentity = hashClientIdentifier(rawIdentity, `rl:${bucketName}`);
  const bucketKey = `ascf:${bucketName}:${hashedIdentity}`;

  if (upstashReady) {
    try {
      const baseUrl = env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, "");
      const headers = {
        Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN!}`,
        "Content-Type": "application/json",
      };

      const res = await fetch(`${baseUrl}/pipeline`, {
        method: "POST",
        headers,
        body: JSON.stringify([
          ["INCR", bucketKey],
          ["EXPIRE", bucketKey, windowSeconds, "NX"],
        ]),
        cache: "no-store",
      });

      if (res.ok) {
        const json = (await res.json()) as Array<{ result?: number }>;
        const count = Number(json[0]?.result ?? 0);
        if (Number.isFinite(count) && count > 0) {
          return { allowed: count <= limit, backend: "upstash" };
        }
      }
    } catch {
      // Fall through to Postgres rate limiter if Upstash has a transient error.
    }
  }

  if (isSupabaseAdminConfigured(env)) {
    try {
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase.rpc("check_rate_limit", {
        p_key: bucketKey,
        p_limit: limit,
        p_window_seconds: windowSeconds,
      });

      if (!error && typeof data === "boolean") {
        return { allowed: data, backend: "postgres" };
      }
    } catch {
      // Fail closed on unexpected backend errors in production? Handled below.
    }
  }

  return {
    allowed: process.env.NODE_ENV !== "production",
    backend: "unavailable",
  };
}
