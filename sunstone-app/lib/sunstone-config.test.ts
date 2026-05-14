import { describe, it, expect, beforeEach } from "vitest";

describe("sunstone-config", () => {
  beforeEach(() => {
    delete process.env.SUNSTONE_SUPER_ADMIN_IDS;
    delete process.env.SKILLUP_TEAM_USER_IDS;
  });

  it("returns empty list when no env var set", async () => {
    const mod = await import("./sunstone-config?empty");
    expect(mod.SUPER_ADMIN_IDS).toEqual([]);
    expect(mod.isSuperAdmin("anything")).toBe(false);
  });

  it("parses comma-separated SUNSTONE_SUPER_ADMIN_IDS", async () => {
    process.env.SUNSTONE_SUPER_ADMIN_IDS = "kp_abc, kp_def,kp_xyz";
    const mod = await import("./sunstone-config?primary");
    expect(mod.SUPER_ADMIN_IDS).toContain("kp_abc");
    expect(mod.SUPER_ADMIN_IDS).toContain("kp_def");
    expect(mod.SUPER_ADMIN_IDS).toContain("kp_xyz");
    expect(mod.isSuperAdmin("kp_def")).toBe(true);
    expect(mod.isSuperAdmin("kp_other")).toBe(false);
  });

  it("falls back to SKILLUP_TEAM_USER_IDS during migration", async () => {
    process.env.SKILLUP_TEAM_USER_IDS = "kp_legacy";
    const mod = await import("./sunstone-config?legacy");
    expect(mod.SUPER_ADMIN_IDS).toContain("kp_legacy");
  });

  it("getPlan returns plan config for known code", async () => {
    const mod = await import("./sunstone-config?plans");
    expect(mod.getPlan("FREE").periodDays).toBe(3);
    expect(mod.getPlan("PRO").priceInr).toBe(50);
    expect(mod.getPlan("ENTERPRISE").frequency).toBe("quarterly");
  });
});
