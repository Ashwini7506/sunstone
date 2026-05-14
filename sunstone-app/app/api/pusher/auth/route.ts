import { NextRequest, NextResponse } from "next/server";
import { pusherServer } from "@/lib/pusher";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";

/**
 * Pusher auth endpoint for private and presence channels.
 *
 * Channel ACL:
 *  - private-user-{userId}            → only that user
 *  - private-team-{teamId}            → user must be in SprintTeam.members
 *  - presence-workspace-{workspaceId} → user must be a WorkspaceMember
 *
 * Anything else is rejected with 403.
 */
export async function POST(req: NextRequest) {
  if (!pusherServer) {
    return NextResponse.json(
      { error: "Pusher not configured" },
      { status: 503 }
    );
  }

  let socketId: string | null = null;
  let channelName: string | null = null;

  // Pusher sends auth requests as application/x-www-form-urlencoded.
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await req.json();
    socketId = body.socket_id;
    channelName = body.channel_name;
  } else {
    const form = await req.formData();
    socketId = String(form.get("socket_id") || "");
    channelName = String(form.get("channel_name") || "");
  }

  if (!socketId || !channelName) {
    return NextResponse.json(
      { error: "Missing socket_id or channel_name" },
      { status: 400 }
    );
  }

  let user;
  try {
    user = await getCurrentUserServer();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ----- private-user-{userId} ------------------------------------------
  if (channelName.startsWith("private-user-")) {
    const targetUserId = channelName.replace("private-user-", "");
    if (targetUserId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const authResponse = pusherServer.authorizeChannel(socketId, channelName);
    return NextResponse.json(authResponse);
  }

  // ----- private-team-{teamId} ------------------------------------------
  if (channelName.startsWith("private-team-")) {
    const teamId = channelName.replace("private-team-", "");
    const team = await db.sprintTeam.findUnique({
      where: { id: teamId },
      select: { members: true },
    });
    if (!team || !team.members.includes(user.id)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const authResponse = pusherServer.authorizeChannel(socketId, channelName);
    return NextResponse.json(authResponse);
  }

  // ----- presence-workspace-{workspaceId} -------------------------------
  if (channelName.startsWith("presence-workspace-")) {
    const workspaceId = channelName.replace("presence-workspace-", "");
    const member = await db.workspaceMember.findUnique({
      where: {
        userId_workspaceId: { userId: user.id, workspaceId },
      },
    });
    if (!member) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const authResponse = pusherServer.authorizeChannel(socketId, channelName, {
      user_id: user.id,
      user_info: { name: user.name, image: (user as any).image ?? null },
    });
    return NextResponse.json(authResponse);
  }

  return NextResponse.json(
    { error: "Unknown channel scope" },
    { status: 403 }
  );
}
