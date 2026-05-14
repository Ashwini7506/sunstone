/**
 * Sunstone runtime configuration.
 *
 * Reads from environment. Never hardcode user IDs, API keys, or per-tenant
 * data here — those flow through env or DB per user/per-request.
 */

/**
 * Super-admin user IDs (Sunstone HQ team members who bypass workspace
 * ACL checks). Comma-separated list of Kinde user IDs.
 *
 * Env: SUNSTONE_SUPER_ADMIN_IDS="kp_xxx,kp_yyy"
 *
 * Legacy fallback: SKILLUP_TEAM_USER_IDS — accepted during migration.
 */
export const SUPER_ADMIN_IDS: readonly string[] = (
  process.env.SUNSTONE_SUPER_ADMIN_IDS ??
  process.env.SKILLUP_TEAM_USER_IDS ??
  ""
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

export function isSuperAdmin(userId: string): boolean {
  return SUPER_ADMIN_IDS.includes(userId);
}

/**
 * Brand / product config (used across UI strings).
 */
export const BRAND = {
  name: "Sunstone Employment Readiness",
  shortName: "Sunstone",
  tagline: "From your college's recruitment data to your placement.",
  supportEmail: process.env.SUNSTONE_SUPPORT_EMAIL ?? "support@sunstone.in",
  primaryDomain: process.env.SUNSTONE_DOMAIN ?? "sunstone.in",
} as const;

/**
 * Subscription plan registry. Replaces hardcoded INR amounts and period
 * lengths scattered across the codebase.
 */
export const SUBSCRIPTION_PLANS = {
  FREE: {
    code: "FREE",
    label: "Free",
    priceInr: 0,
    periodDays: 3,
    frequency: "trial" as const,
  },
  PRO: {
    code: "PRO",
    label: "Pro",
    priceInr: 50,
    periodDays: 30,
    frequency: "monthly" as const,
  },
  ENTERPRISE: {
    code: "ENTERPRISE",
    label: "Enterprise",
    priceInr: 120,
    periodDays: 90,
    frequency: "quarterly" as const,
  },
} as const;

export type PlanCode = keyof typeof SUBSCRIPTION_PLANS;

export function getPlan(code: PlanCode) {
  return SUBSCRIPTION_PLANS[code];
}
