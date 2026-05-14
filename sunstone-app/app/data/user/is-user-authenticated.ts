/**
 * Compatibility shim — old SkillUp code calls `userRequired()` expecting a
 * Kinde-shaped user. We now return a Supabase user mapped to that shape so
 * existing call-sites keep working unchanged.
 */

import {
  getSupabaseUser,
  requireSupabaseUser,
} from "@/lib/get-current-user";

export const userRequired = async () => {
  const user = await requireSupabaseUser();
  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;

  // Map Supabase shape → Kinde shape so legacy code keeps compiling.
  const kindeShapedUser = {
    id: user.id,
    email: user.email ?? null,
    given_name:
      (metadata.given_name as string | undefined) ??
      (typeof metadata.name === "string" ? metadata.name.split(" ")[0] : null),
    family_name:
      (metadata.family_name as string | undefined) ??
      (typeof metadata.name === "string"
        ? metadata.name.split(" ").slice(1).join(" ") || null
        : null),
    picture: (metadata.avatar_url as string | undefined) ?? null,
  };

  return { user: kindeShapedUser, isUserAuthenticated: true };
};

/**
 * Non-throwing check — returns null if no session.
 */
export const tryGetUser = async () => {
  const user = await getSupabaseUser();
  if (!user) return null;
  return user;
};
