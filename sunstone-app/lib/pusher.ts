import Pusher from "pusher";
import PusherClient from "pusher-js";

/**
 * Pusher real-time layer.
 *
 * Channels:
 *  - private-user-{userId}       → personal notifications + DMs
 *  - private-team-{teamId}       → team chat + story state updates
 *  - presence-workspace-{wsId}   → workspace presence
 *
 * Events:
 *  - "new-message"     → { id, senderId, receiverId, content, createdAt }
 *  - "story-advanced"  → { teamId, nextSegment, unlockedTasks, chapterUnlocked }
 *  - "notification"    → { id, type, description, createdAt, ...meta }
 *
 * Env vars expected:
 *   PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER (server)
 *   NEXT_PUBLIC_PUSHER_KEY, NEXT_PUBLIC_PUSHER_CLUSTER (client)
 *
 * If env is missing, server/client are null and triggers are no-ops so that
 * dev environments without Pusher creds keep working.
 */

const serverConfigured =
  !!process.env.PUSHER_APP_ID &&
  !!process.env.PUSHER_KEY &&
  !!process.env.PUSHER_SECRET &&
  !!process.env.PUSHER_CLUSTER;

export const pusherServer: Pusher | null = serverConfigured
  ? new Pusher({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.PUSHER_CLUSTER!,
      useTLS: true,
    })
  : null;

export const pusherClient: PusherClient | null =
  typeof window !== "undefined" &&
  !!process.env.NEXT_PUBLIC_PUSHER_KEY &&
  !!process.env.NEXT_PUBLIC_PUSHER_CLUSTER
    ? new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
        authEndpoint: "/api/pusher/auth",
        forceTLS: true,
      })
    : null;

// ---------------------------------------------------------------------------
// Channel name helpers — keep naming consistent across the codebase.
// ---------------------------------------------------------------------------

export const userChannel = (userId: string) => `private-user-${userId}`;
export const teamChannel = (teamId: string) => `private-team-${teamId}`;
export const workspacePresenceChannel = (workspaceId: string) =>
  `presence-workspace-${workspaceId}`;

// ---------------------------------------------------------------------------
// Event name constants
// ---------------------------------------------------------------------------

export const PUSHER_EVENTS = {
  NEW_MESSAGE: "new-message",
  STORY_ADVANCED: "story-advanced",
  NOTIFICATION: "notification",
} as const;

// ---------------------------------------------------------------------------
// Safe trigger wrapper — never crashes a request if Pusher is misconfigured.
// ---------------------------------------------------------------------------

export async function tryPusherTrigger(
  channel: string | string[],
  event: string,
  payload: unknown
): Promise<boolean> {
  if (!pusherServer) {
    // Pusher not configured in this environment → no-op.
    return false;
  }
  try {
    await pusherServer.trigger(channel, event, payload);
    return true;
  } catch (err) {
    // Don't let real-time failures break the underlying request.
    console.error("[pusher] trigger failed", { channel, event, err });
    return false;
  }
}
