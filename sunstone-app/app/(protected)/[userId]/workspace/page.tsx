import { redirect } from "next/navigation";
import { db } from "@/lib/db";

/**
 * `/[userId]/workspace` (no workspaceId) — look up the user's first workspace
 * and redirect into it. If none exists, send them to the create-workspace flow.
 */
const Page = async ({
  params,
}: {
  params: Promise<{ userId: string }>;
}) => {
  const { userId } = await params;

  const membership = await db.workspaceMember.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { workspaceId: true },
  });

  if (!membership) {
    redirect("/create-workspace");
  }

  redirect(`/${userId}/workspace/${membership.workspaceId}/dashboard`);
};

export default Page;
