import { notFound } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";
import { AppSidebar } from "@/components/sunstone/AppSidebar";

/**
 * Workspace shell — Sunstone sidebar wraps every page inside the workspace
 * (home, dashboard, quests, portfolio, settings, etc.). Verifies that the
 * `userId` and `workspaceId` in the URL actually belong to the signed-in user.
 */
export default async function WorkspaceIdLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const user = await getCurrentUserServer();

  // URL must belong to the signed-in user.
  if (user.id !== userId) {
    notFound();
  }
  const membership = await db.workspaceMember.findFirst({
    where: { userId, workspaceId },
    select: { id: true },
  });
  if (!membership) notFound();

  return (
    <div className="flex min-h-screen bg-white">
      <AppSidebar
        userId={userId}
        workspaceId={workspaceId}
        user={{
          name: user.name,
          email: user.email,
          image: user.image,
          semester: user.semester,
          branch: user.branch,
        }}
      />
      <div className="flex-1">{children}</div>
    </div>
  );
}
