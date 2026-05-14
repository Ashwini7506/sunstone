import { db } from "@/lib/db";
import {
  tryPusherTrigger,
  userChannel,
  PUSHER_EVENTS,
} from "@/lib/pusher";
import type { Prisma } from "@prisma/client";

/**
 * Create an Activity (the underlying "notification" record in this app) and
 * broadcast it in real time to its recipient's private channel.
 *
 * `Activity.userId` is the *recipient* (whose notification feed it appears in)
 * — see `app/api/notifications/route.ts` which queries by `userId: user.id`.
 *
 * Existing call-sites should migrate from `db.activity.create({ data })` to
 * `createActivity(data)` to get real-time delivery for free. Behaviour is
 * additive: persistence happens first; Pusher fires only on success and
 * can never crash the request.
 */
export async function createActivity(data: Prisma.ActivityUncheckedCreateInput) {
  const activity = await db.activity.create({ data });

  await tryPusherTrigger(
    userChannel(activity.userId),
    PUSHER_EVENTS.NOTIFICATION,
    {
      id: activity.id,
      type: activity.type,
      description: activity.description,
      createdAt: activity.createdAt,
      projectId: activity.projectId,
      joinRequestId: activity.joinRequestId,
      taskId: activity.taskId,
      workspaceId: activity.workspaceId,
      read: activity.read,
    }
  );

  return activity;
}
