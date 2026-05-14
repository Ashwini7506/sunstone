/**
 * Supabase middleware helper — call this from `middleware.ts` at the project
 * root to refresh the auth session on every request. Without this, sessions
 * expire mid-request and protected pages bounce to login unnecessarily.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the access token if it's stale. Must run before reading user.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Route protection: routes under `(protected)` need an authed user.
  // Workspace URLs are `/[userId]/workspace/[workspaceId]/...` so we match the
  // `/workspace/` segment anywhere in the path.
  const path = request.nextUrl.pathname;
  const isProtected =
    /\/workspace\//.test(path) ||
    path.startsWith("/create-workspace") ||
    path.startsWith("/make-a-wish") ||
    path.startsWith("/sprint-explanation") ||
    path.startsWith("/sprint/invitation") ||
    path.startsWith("/subscription-policies") ||
    path.startsWith("/invite");

  if (
    !user &&
    isProtected &&
    !path.startsWith("/auth") &&
    !path.startsWith("/login") &&
    !path.startsWith("/signup")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
