import { notFound, redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";
import {
  TOTAL_STEPS,
  getQuestion,
} from "@/lib/sunstone/questionnaire";
import QuestionScreen from "./QuestionScreen";

export default async function QuestionnaireStep({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string; step: string }>;
}) {
  const { userId, workspaceId, step: stepRaw } = await params;
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;
  const user = await getCurrentUserServer();
  if (user.questionnaireCompleted) redirect(`${base}/onboarding/processing`);

  const step = Number(stepRaw);

  if (!Number.isInteger(step) || step < 1 || step > TOTAL_STEPS) {
    notFound();
  }

  const question = getQuestion(step);
  if (!question) notFound();

  // Pre-fill if user already answered (lets them go back without losing data)
  const existing = await db.questionnaireAnswer.findUnique({
    where: { userId_questionId: { userId: user.id, questionId: question.id } },
  });

  return (
    <QuestionScreen
      workspaceBase={base}
      question={question}
      total={TOTAL_STEPS}
      initialAnswer={existing?.answer ?? null}
      initialSkipped={existing?.skipped ?? false}
    />
  );
}
