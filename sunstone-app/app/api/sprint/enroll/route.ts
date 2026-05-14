import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { revalidateSprintCohort, revalidateUser } from "@/lib/revalidate";

export async function POST(req: Request) {
  const user = await getCurrentUserServer();
  const { cohortId, intendedRole, workspaceId } = await req.json();

  const enrollment = await db.sprintEnrollment.upsert({
    where: { cohortId_userId: { cohortId, userId: user.id } },
    update: { intendedRole },
    create: { cohortId, userId: user.id, intendedRole },
  });

  // Kill stale sprint hub + admin view + user-scoped cache
  if (workspaceId) revalidateSprintCohort(workspaceId, cohortId);
  revalidateUser(user.id);

  return NextResponse.json(enrollment);
}
