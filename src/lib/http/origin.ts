import { getPublicEnv } from "@/config/env";

const SAFE_HOST_PATTERN = /^[a-z0-9.-]+(?::\d{1,5})?$/i;

function isLoopbackHost(host: string): boolean {
  const bare = host.split(":")[0]?.toLowerCase() ?? "";
  return bare === "localhost" || bare === "127.0.0.1" || bare === "[::1]";
}

/**
 * Resolves the exact origin (protocol + host) of the app handling this request,
 * so generated invitation URLs and QR codes always match the domain the admin
 * is currently using (production domain, custom domain, preview URL, or localhost).
 *
 * Strictly validates host syntax and falls back to `NEXT_PUBLIC_SITE_URL` if
 * headers are missing or malformed (preventing Host header injection).
 */
export function resolveRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const hostHeader = request.headers.get("host")?.trim();
  const candidateHost = forwardedHost || hostHeader;

  if (candidateHost && SAFE_HOST_PATTERN.test(candidateHost)) {
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
    const proto = isLoopbackHost(candidateHost)
      ? forwardedProto === "https"
        ? "https"
        : "http"
      : "https";
    return `${proto}://${candidateHost}`;
  }

  try {
    const reqUrl = new URL(request.url);
    if (reqUrl.protocol === "https:" || reqUrl.protocol === "http:") {
      return reqUrl.origin;
    }
  } catch {
    // Fall through to env fallback
  }

  return getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
}
