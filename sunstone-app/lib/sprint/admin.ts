/**
 * Workspace admin authorization.
 *
 * Single source of truth for workspace-level permission checks. Replaces
 * the previous duplicated `admin.ts` + `admin-access.ts` files.
 *
 * Permission model (matches Prisma AccessLevel enum):
 *   OWNER  — full admin (CRUD on workspace, members, cohorts)
 *   MEMBER — standard access (can use the product within the workspace)
 *   VIEWER — read-only
 *
 * Super-admin bypass: users in SUPER_ADMIN_IDS env var bypass all checks.
 */

import { db } from "@/lib/db";
import { isSuperAdmin } from "@/lib/sunstone-config";

export class UnauthorizedError extends Error {
  status = 403;
  constructor(message = "Not authorized.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * Returns the user's access level in the workspace, or null if not a member.
 * Super admins are reported as OWNER.
 */
export async function getWorkspaceAccess(
  userId: string,
  workspaceId: string
): Promise<"OWNER" | "MEMBER" | "VIEWER" | null> {
  if (isSuperAdmin(userId)) return "OWNER";

  const member = await db.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
    select: { accessLevel: true },
  });

  return member?.accessLevel ?? null;
}

/**
 * Throws UnauthorizedError if user is not an OWNER (or super admin) for
 * the workspace.
 */
export async function requireWorkspaceAdmin(
  userId: string,
  workspaceId: string
): Promise<true> {
  const access = await getWorkspaceAccess(userId, workspaceId);
  if (access !== "OWNER") {
    throw new UnauthorizedError("Workspace admin (OWNER) access required.");
  }
  return true;
}

/**
 * Boolean check — true if user is OWNER or super admin. Use this when you
 * want to branch UI rather than throw.
 */
export async function isWorkspaceAdmin(
  userId: string,
  workspaceId: string
): Promise<boolean> {
  const access = await getWorkspaceAccess(userId, workspaceId);
  return access === "OWNER";
}

/**
 * Throws if user is not a member of the workspace at any level. Used as
 * the basic gate before any workspace-scoped operation.
 */
export async function requireWorkspaceMember(
  userId: string,
  workspaceId: string
): Promise<"OWNER" | "MEMBER" | "VIEWER"> {
  const access = await getWorkspaceAccess(userId, workspaceId);
  if (!access) {
    throw new UnauthorizedError("Not a member of this workspace.");
  }
  return access;
}

/**
 * Last-owner protection — prevents demoting / removing the only OWNER
 * of a workspace. Call BEFORE the mutation that would drop them.
 */
export async function validateLastOwnerProtection(
  workspaceId: string,
  userIdBeingChanged: string
): Promise<true> {
  const [ownerCount, target] = await Promise.all([
    db.workspaceMember.count({
      where: { workspaceId, accessLevel: "OWNER" },
    }),
    db.workspaceMember.findUnique({
      where: {
        userId_workspaceId: { userId: userIdBeingChanged, workspaceId },
      },
      select: { accessLevel: true },
    }),
  ]);

  if (ownerCount <= 1 && target?.accessLevel === "OWNER") {
    throw new Error(
      "Cannot remove the last OWNER from this workspace. Promote another member first."
    );
  }
  return true;
}

/**
 * Promote / demote a workspace member. Admin-only operation. Protected
 * against removing the last owner.
 */
export async function promoteWorkspaceMember(
  adminUserId: string,
  workspaceId: string,
  targetUserId: string,
  newLevel: "OWNER" | "MEMBER" | "VIEWER"
) {
  await requireWorkspaceAdmin(adminUserId, workspaceId);

  // If demoting from OWNER, ensure they're not the last one.
  if (newLevel !== "OWNER") {
    await validateLastOwnerProtection(workspaceId, targetUserId);
  }

  return db.workspaceMember.update({
    where: {
      userId_workspaceId: { userId: targetUserId, workspaceId },
    },
    data: { accessLevel: newLevel },
    include: { user: { select: { id: true, email: true, name: true } } },
  });
}

/**
 * List workspace members with their access level. Sorted OWNER → MEMBER → VIEWER.
 */
export async function getWorkspaceMembers(workspaceId: string) {
  return db.workspaceMember.findMany({
    where: { workspaceId },
    include: {
      user: {
        select: { id: true, email: true, name: true, image: true },
      },
    },
    orderBy: [{ accessLevel: "desc" }, { user: { email: "asc" } }],
  });
}
