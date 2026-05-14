/**
 * @deprecated — moved to `@/lib/sunstone-config`. This file re-exports for
 * backward compatibility during migration. New code should import from
 * sunstone-config directly.
 */
import { SUPER_ADMIN_IDS } from "./sunstone-config";

/** @deprecated Use SUPER_ADMIN_IDS from sunstone-config */
export const SKILLUP_TEAM_USER_ID = SUPER_ADMIN_IDS;

/** @deprecated Use BRAND from sunstone-config */
export const SKILLUP_TEAM_CONFIG = {
  userId: SUPER_ADMIN_IDS,
  name: "Sunstone HQ Team",
  description: "Sunstone HQ curated content and admin access",
} as const;
