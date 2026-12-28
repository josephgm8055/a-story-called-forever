import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv, isSupabaseConfigured } from "@/config/env";

/**
 * Refreshes Supabase auth cookies on incoming requests inside Next.js 16 `proxy.ts`.
 *
 * SECURITY NOTE: Proxy is strictly for cookie refresh and redirect convenience.
 * It is NEVER the sole authorization boundary — every `/admin` Server Component,
 * Server Action, and Route Handler must independently verify `requireAdmin()`.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const env = getPublicEnv();
  if (!isSupabaseConfigured(env)) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // Verify claims & refresh expired tokens before rendering.
  // Do not run unrelated async logic between createServerClient and getClaims().
  const { data } = await supabase.auth.getClaims();

  const { pathname } = request.nextUrl;
  const isProtectedAdminPath =
    pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");

  if (isProtectedAdminPath && !data?.claims) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}
