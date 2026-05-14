import { NextResponse } from "next/server";
import { advanceTeamSegment } from "@/lib/sprint/story-logic";
import { db } from "@/lib/db";
import { revalidateSprintTeam } from "@/lib/revalidate";
import {
  tryPusherTrigger,
  teamChannel,
  PUSHER_EVENTS,
} from "@/lib/pusher";

export async function POST(req: Request) {
  const { teamId, segmentId, choiceId } = await req.json();
  if (!teamId || !segmentId) {
    return NextResponse.json({ error: "teamId & segmentId required" }, { status: 400 });
  }
  const result = await advanceTeamSegment(teamId, segmentId, choiceId);

  // Look up workspaceId for revalidation
  const team = await db.sprintTeam.findUnique({
    where: { id: teamId },
    select: { cohort: { select: { workspaceId: true } } },
  });
  if (team) revalidateSprintTeam(team.cohort.workspaceId, teamId);

  // Broadcast new story state to every teammate viewing the StoryEngine.
  await tryPusherTrigger(teamChannel(teamId), PUSHER_EVENTS.STORY_ADVANCED, {
    teamId,
    fromSegmentId: segmentId,
    choiceId: choiceId ?? null,
    nextSegment: result.nextSegment,
    unlockedTasks: result.unlockedTasks,
    chapterUnlocked: (result as { chapterUnlocked?: number | null }).chapterUnlocked ?? null,
  });

  return NextResponse.json({
    nextSegment: result.nextSegment,
    unlockedTasks: result.unlockedTasks,
  });
}
