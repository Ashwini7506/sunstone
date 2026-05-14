/**
 * Resolve the currently authenticated user, both at the Supabase auth layer
 * (for session validation) and at the Prisma layer (for our domain User row).
 *
 * If the Supabase user doesn't yet have a corresponding Prisma User row,
 * one is created on the fly (just-in-time provisioning).
 */

import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Returns the Supabase auth user (or null if not signed in).
 * Use this when you want to branch on auth state without redirecting.
 */
/**
 * React.cache() dedupes calls within a single request. Layout + page + child
 * components can all call this freely — only one Supabase round-trip happens.
 */
export const getSupabaseUser = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/**
 * Strict version — redirects to /login if no session. Returns the Supabase
 * auth user object.
 */
export async function requireSupabaseUser() {
  const user = await getSupabaseUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

/**
 * Returns the full Prisma User row (creates one if it doesn't exist). Used
 * everywhere the app needs domain user data (workspace, profile, etc.).
 *
 * Throws / redirects if not authenticated.
 */
export const getCurrentUserServer = cache(async () => {
  const authUser = await requireSupabaseUser();

  const email = authUser.email ?? `${authUser.id}@noemail.sunstone.local`;
  const metadata = (authUser.user_metadata ?? {}) as Record<string, unknown>;

  const name =
    (typeof metadata.name === "string" && metadata.name) ||
    (typeof metadata.full_name === "string" && metadata.full_name) ||
    [metadata.given_name, metadata.family_name].filter(Boolean).join(" ") ||
    email;

  // Prefer lookup by id (Supabase uuid), fall back to email for legacy rows.
  let dbUser = await db.user.findUnique({ where: { id: authUser.id } });
  if (!dbUser && authUser.email) {
    dbUser = await db.user.findUnique({ where: { email: authUser.email } });
    // If a legacy row exists under email, migrate its id to the Supabase id.
    if (dbUser && dbUser.id !== authUser.id) {
      dbUser = await db.user.update({
        where: { email: authUser.email },
        data: { id: authUser.id },
      });
    }
  }

  if (!dbUser) {
    dbUser = await db.user.create({
      data: {
        id: authUser.id,
        name,
        email,
        role: "student",
        job: "Student",
        image: (metadata.avatar_url as string | undefined) ?? null,
      },
    });
  }

  return dbUser;
});
