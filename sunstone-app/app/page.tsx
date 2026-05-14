import Link from "next/link";
import { redirect } from "next/navigation";
import { getSupabaseUser } from "@/lib/get-current-user";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  // Signed-in users skip the marketing landing entirely. DB lookup is
  // wrapped — if the pooler is mid-handshake we still render the landing
  // rather than 500 the page.
  const user = await getSupabaseUser();
  if (user) {
    try {
      const membership = await db.workspaceMember.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "asc" },
        select: { workspaceId: true },
      });
      if (membership) {
        redirect(`/${user.id}/workspace/${membership.workspaceId}`);
      }
      redirect("/create-workspace");
    } catch (err) {
      // redirect() throws a special NEXT_REDIRECT — let it bubble.
      if (
        err &&
        typeof err === "object" &&
        "digest" in err &&
        String((err as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")
      ) {
        throw err;
      }
      // Any other error (DB unreachable, etc.) — fall through to landing.
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Top bar */}
      <header className="flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
            S
          </div>
          <span className="text-base font-semibold tracking-tight text-zinc-900">
            Sunstone
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button
              variant="ghost"
              className="h-10 rounded-full text-sm font-medium text-zinc-700"
            >
              Sign in
            </Button>
          </Link>
          <Link href="/signup">
            <Button className="h-10 rounded-full bg-[#2D5BFF] px-5 text-sm font-semibold text-white hover:bg-[#1E47D9]">
              Create account
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="max-w-[760px]">
          <p className="mb-8 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#2D5BFF]">
            Sunstone Employment Readiness
          </p>

          <h1 className="mb-8 text-5xl font-semibold leading-[1.1] tracking-tight text-zinc-900 md:text-[56px]">
            From your college's recruitment data <br />
            to your placement.
          </h1>

          <p className="mx-auto mb-12 max-w-[600px] text-[17px] leading-[1.65] text-zinc-600">
            CGPA stopped predicting who gets placed two years ago. Sunstone
            reads your college's actual recruiter history and builds a
            personalised 18-month path. Quests · Score · Verified credential.
          </p>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/signup">
              <Button
                size="lg"
                className="h-14 rounded-full bg-[#2D5BFF] px-10 text-base font-semibold text-white hover:bg-[#1E47D9]"
              >
                Create your account →
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="h-14 rounded-full border-zinc-200 px-10 text-base font-medium text-zinc-700 hover:bg-zinc-50"
              >
                I already have one
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-xs text-zinc-500">
            Walking the journey of Karan, BTech ECE, Sem 6, Greater Noida ·
            18 months to placement.
          </p>
        </div>
      </main>

      {/* Three pillars */}
      <section className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Pillar
            eyebrow="For students"
            title="Personalised 18-month path"
            body="Conversational onboarding (16 questions, ~10 min) feeds a Smart Portfolio. Daily quests build evidence. Dynamic resume per role."
          />
          <Pillar
            eyebrow="For Sunstone teams"
            title="Pipelines + Coordinator console"
            body="4 data pipelines (engagement, academic, happiness, employability) feed a Multi-Campus dashboard. Catch at-risk students 2 weeks earlier."
          />
          <Pillar
            eyebrow="For recruiters"
            title="Verified credential"
            body="Per-role Employment Readiness Score follows the student into your normal hiring funnel. No onboarding required."
          />
        </div>
      </section>

      <footer className="border-t border-zinc-100 px-8 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-[11px] font-medium text-zinc-500 sm:flex-row">
          <span>Sunstone × Pay-After-Placement</span>
          <span>End-to-end encrypted · DPDP compliant · Powered by Supabase</span>
        </div>
      </footer>
    </div>
  );
}

function Pillar({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl bg-[#F5F5F5] p-7">
      <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
        {eyebrow}
      </p>
      <h3 className="mt-3 text-lg font-semibold tracking-tight text-zinc-900">
        {title}
      </h3>
      <p className="mt-2 text-[13px] leading-relaxed text-zinc-600">{body}</p>
    </div>
  );
}
