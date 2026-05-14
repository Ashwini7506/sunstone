import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { Button } from "@/components/ui/button";

export default async function WelcomePage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const user = await getCurrentUserServer();
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;

  // Already onboarded — bounce to the real dashboard.
  if (user.questionnaireCompleted) {
    redirect(base);
  }

  const firstName = user.name?.split(" ")[0] ?? "there";
  const semester = user.semester ?? 6; // default if SSO didn't fill it
  const monthsToPlacement = Math.max(0, (8 - semester) * 6);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Top bar */}
      <header className="flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
            S
          </div>
        </div>
        <div className="text-xs font-medium text-zinc-500">
          Sem {semester} · Sunstone partner college
        </div>
      </header>

      {/* Centered hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="max-w-[720px]">
          <p className="mb-8 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#2D5BFF]">
            Employment Readiness
          </p>

          <h1 className="mb-8 text-4xl font-semibold leading-[1.15] tracking-tight text-zinc-900 md:text-[44px]">
            {firstName}, you're in Sem {semester}.{" "}
            {monthsToPlacement} months to placement.
          </h1>

          <p className="mx-auto mb-12 max-w-[600px] text-[17px] leading-[1.65] text-zinc-600">
            We built this because CGPA stopped predicting who gets placed two
            years ago — and your college's recruitment data tells us something
            specific about what does. Over the next 10 minutes, we'll figure
            out where you stand, what to build, and which paths your college
            actually opens.
          </p>

          <Link href={`${base}/onboarding/confirm`}>
            <Button
              size="lg"
              className="h-14 rounded-full bg-[#2D5BFF] px-8 text-base font-semibold text-white hover:bg-[#1E47D9]"
            >
              Begin →
            </Button>
          </Link>

          <p className="mt-6 text-sm text-zinc-500">
            <Link href={base} className="hover:text-zinc-700">
              Skip — come back later
            </Link>
          </p>
        </div>
      </main>

      <footer className="border-t border-zinc-100 px-8 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between text-[11px] font-medium text-zinc-400">
          <span>Sunstone · Pay-After-Placement</span>
          <span>End-to-end encrypted · DPDP compliant</span>
        </div>
      </footer>
    </div>
  );
}
