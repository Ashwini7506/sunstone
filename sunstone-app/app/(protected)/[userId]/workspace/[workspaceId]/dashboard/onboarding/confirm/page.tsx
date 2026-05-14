import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";
import ConfirmForm from "./ConfirmForm";

export default async function ConfirmPage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const user = await getCurrentUserServer();
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;

  if (user.questionnaireCompleted) {
    redirect(base);
  }

  // Default campus for V1 demo — Greater Noida (seeded). Future: campus
  // picker from list of all partner campuses, scoped by user's email domain.
  const campus = await db.campus.findFirst({
    orderBy: { partnerSince: "asc" },
  });

  return (
    <ConfirmForm
      workspaceBase={base}
      defaultName={user.name}
      defaultBranch={user.branch ?? "BTech Electronics & Communication"}
      defaultSemester={user.semester ?? 6}
      defaultEnrollmentYear={user.enrollmentYear ?? new Date().getFullYear() - 3}
      defaultExpectedGradYear={
        user.expectedGradYear ?? new Date().getFullYear() + 1
      }
      campus={
        campus
          ? { id: campus.id, name: campus.name, city: campus.city }
          : null
      }
    />
  );
}
