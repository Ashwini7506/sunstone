/**
 * Centralized revalidation helper.
 *
 * Every mutation API route / server action should call one of these helpers
 * after the mutation succeeds. This kills the "static state until refresh"
 * bug — Next.js Router Cache + RSC Payload Cache both get invalidated.
 *
 * Pattern: import { revalidate } from "@/lib/revalidate" and call the
 * appropriate scoped helper. Never call `revalidatePath` directly elsewhere.
 */

import { revalidatePath, revalidateTag } from "next/cache";

const CACHE_TAGS = {
  user: (userId: string) => `user:${userId}`,
  workspace: (workspaceId: string) => `workspace:${workspaceId}`,
  project: (projectId: string) => `project:${projectId}`,
  task: (taskId: string) => `task:${taskId}`,
  portfolio: (userId: string) => `portfolio:${userId}`,
  sprint: (cohortId: string) => `sprint:${cohortId}`,
  team: (teamId: string) => `team:${teamId}`,
  subscription: (userId: string) => `subscription:${userId}`,
  notifications: (userId: string) => `notifications:${userId}`,
} as const;

export const cacheTags = CACHE_TAGS;

/**
 * Workspace-scoped revalidation. Use after creating/updating workspace,
 * member, project list within a workspace.
 */
export function revalidateWorkspace(workspaceId: string) {
  // URL shape is `/[userId]/workspace/[workspaceId]/...` — we don't have
  // userId in scope here so we revalidate the parameterised route.
  revalidatePath(`/[userId]/workspace/[workspaceId]`, "page");
  revalidatePath(`/[userId]/workspace/[workspaceId]`, "layout");
  revalidateTag(CACHE_TAGS.workspace(workspaceId));
}

/**
 * Project-scoped revalidation. Use after task CRUD, comment, member change.
 */
export function revalidateProject(workspaceId: string, projectId: string) {
  revalidatePath(`/[userId]/workspace/[workspaceId]/projects/[projectId]`, "layout");
  revalidatePath(`/[userId]/workspace/[workspaceId]`, "page");
  revalidateTag(CACHE_TAGS.project(projectId));
  revalidateTag(CACHE_TAGS.workspace(workspaceId));
}

/**
 * Task-scoped revalidation. Use after task update / comment / file attach.
 */
export function revalidateTask(workspaceId: string, projectId: string, taskId: string) {
  revalidatePath(
    `/[userId]/workspace/[workspaceId]/projects/[projectId]/[taskId]`,
    "page"
  );
  revalidatePath(`/[userId]/workspace/[workspaceId]/projects/[projectId]`, "page");
  revalidateTag(CACHE_TAGS.task(taskId));
  revalidateTag(CACHE_TAGS.project(projectId));
}

/**
 * Portfolio-scoped revalidation. Use after skill rating, portfolio entry add.
 */
export function revalidatePortfolio(workspaceId: string, userId: string) {
  revalidatePath(`/[userId]/workspace/[workspaceId]/portfolio/[profileUserId]`, "page");
  revalidateTag(CACHE_TAGS.portfolio(userId));
}

/**
 * Sprint cohort-scoped revalidation. Use after enrollment / team CRUD /
 * cohort updates. Sprint hub + admin both refresh.
 */
export function revalidateSprintCohort(workspaceId: string, cohortId?: string) {
  revalidatePath(`/[userId]/workspace/[workspaceId]/sprint`, "layout");
  revalidatePath(`/[userId]/workspace/[workspaceId]/sprint/admin`, "page");
  if (cohortId) revalidateTag(CACHE_TAGS.sprint(cohortId));
  revalidateTag(CACHE_TAGS.workspace(workspaceId));
}

/**
 * Team-scoped revalidation. Use after story advance, vote, upload.
 */
export function revalidateSprintTeam(workspaceId: string, teamId: string) {
  revalidatePath(`/[userId]/workspace/[workspaceId]/sprint/[teamId]/play`, "page");
  revalidatePath(`/[userId]/workspace/[workspaceId]/sprint`, "page");
  revalidatePath(`/team/${teamId}`); // public team page
  revalidateTag(CACHE_TAGS.team(teamId));
}

/**
 * User-scoped revalidation. Use after settings change, profile update,
 * onboarding completion.
 */
export function revalidateUser(userId: string) {
  revalidateTag(CACHE_TAGS.user(userId));
  // user might be on any workspace page; invalidate root
  revalidatePath("/", "layout");
}

/**
 * Subscription revalidation. Use after upgrade / cancel / verify.
 */
export function revalidateSubscription(workspaceId: string, userId: string) {
  revalidatePath(`/[userId]/workspace/[workspaceId]/subscription`, "page");
  revalidateTag(CACHE_TAGS.subscription(userId));
}

/**
 * Notifications revalidation. Use after activity create / mark read.
 */
export function revalidateNotifications(userId: string) {
  revalidateTag(CACHE_TAGS.notifications(userId));
}

/**
 * Public credential revalidation. Use after credential issue / revoke
 * (Sunstone-specific).
 */
export function revalidateCredential(slug: string) {
  revalidatePath(`/credential/${slug}`);
}

/**
 * Nuclear option — revalidate everything for the current user. Use sparingly,
 * mainly after multi-resource mutations like a quest completion that touches
 * portfolio + score + activity + notifications.
 */
export function revalidateAll(userId: string, workspaceId?: string) {
  revalidateUser(userId);
  revalidateNotifications(userId);
  if (workspaceId) revalidateWorkspace(workspaceId);
}
