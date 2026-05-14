import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";
import { CreateWorkspaceform } from "@/components/workspace/create-workspace-form";

// Bounce signed-in users who already have a workspace straight in.
export default async function CreateWorkspacePage() {
  const user = await getCurrentUserServer();
  const existing = await db.workspaceMember.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    select: { workspaceId: true },
  });
  if (existing) {
    redirect(`/${user.id}/workspace/${existing.workspaceId}`);
  }
  return <CreateWorkspaceform />;
}
