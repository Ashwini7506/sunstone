/**
 * Supabase OAuth + email-confirmation callback. After a user signs in via
 * Google (or confirms their email link), Supabase redirects here with a
 * `code` query param that we exchange for a session.
 */

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const explicitNext = searchParams.get("next");

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Caller can force a destination via ?next=… (used by login flow).
      if (explicitNext) {
        return NextResponse.redirect(`${origin}${explicitNext}`);
      }

      // Otherwise figure out the right landing based on workspace state.
      const userId = data.user?.id ?? data.session?.user?.id;
      if (userId) {
        const membership = await db.workspaceMember.findFirst({
          where: { userId },
          orderBy: { createdAt: "asc" },
          select: { workspaceId: true },
        });
        if (membership) {
          return NextResponse.redirect(
            `${origin}/${userId}/workspace/${membership.workspaceId}`
          );
        }
        return NextResponse.redirect(`${origin}/create-workspace`);
      }
      return NextResponse.redirect(`${origin}/create-workspace`);
    }
  }

  // If exchange fails, send back to login with an error flag.
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
