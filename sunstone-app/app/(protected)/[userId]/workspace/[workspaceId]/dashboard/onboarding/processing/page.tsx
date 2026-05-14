import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import ProcessingClient from "./ProcessingClient";

export default async function ProcessingPage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;
  const user = await getCurrentUserServer();
  if (user.questionnaireCompleted) {
    redirect(`${base}/onboarding/plan`);
  }
  // The batch save + Activity log fires from the client component so we can
  // read the questionnaire draft from localStorage (Zustand persist) before
  // shipping it to the server.
  return <ProcessingClient workspaceBase={base} />;
}

export const dynamic = "force-dynamic";
