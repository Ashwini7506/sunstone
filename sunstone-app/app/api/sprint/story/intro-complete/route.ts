import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { revalidateSprintTeam } from "@/lib/revalidate";

export async function POST(req: Request) {
  const { teamId } = await req.json();
  if (!teamId) {
    return NextResponse.json({ error: "teamId required" }, { status: 400 });
  }

  const baseState = {
    started: true,
    seenIntro: true,
    currentChapter: null,
    currentSegment: null,
    history: [],
  };

  const existing = await db.sprintTeamStoryState.findUnique({ where: { teamId } });

  const result = existing
    ? await db.sprintTeamStoryState.update({
        where: { teamId },
        data: { state: baseState },
      })
    : await db.sprintTeamStoryState.create({
        data: { teamId, state: baseState },
      });

  const team = await db.sprintTeam.findUnique({
    where: { id: teamId },
    select: { cohort: { select: { workspaceId: true } } },
  });
  if (team) revalidateSprintTeam(team.cohort.workspaceId, teamId);

  return NextResponse.json(result);
}
