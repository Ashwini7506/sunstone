import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import PrivacyContinue from "./PrivacyContinue";

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const user = await getCurrentUserServer();
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;
  if (user.questionnaireCompleted) redirect(base);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between px-8 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
          S
        </div>
        <ProgressDots step={3} total={5} label="Privacy" />
        <span className="text-xs font-medium text-zinc-500">
          Save and come back later
        </span>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-[720px]">
          <p className="mb-8 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#2D5BFF]">
            Step 2 · Before we begin
          </p>
          <h1 className="mb-10 text-4xl font-semibold leading-tight tracking-tight text-zinc-900">
            Three things you should know about your data.
          </h1>

          <div className="space-y-1 rounded-3xl bg-[#F5F5F5] p-10">
            <PrivacySection
              icon="lock"
              accent="blue"
              title="Only you and the AI see this"
              body="Your questionnaire conversation, your portfolio details, your quest activity — Sunstone placement teams and counsellors cannot read it. Recruiters never see your raw answers. Only the portfolio items you explicitly approve get shared downstream."
            />
            <Divider />
            <PrivacySection
              icon="trash"
              title="You can delete anything later"
              body="Any answer, any portfolio item, any quest output — removable from Settings → Portfolio. Deletion cascades cleanly: the answer disappears, evidence built from it disappears, AI retraining excludes it. No silent retention."
            />
            <Divider />
            <PrivacySection
              icon="shield"
              title="End-to-end encrypted · DPDP compliant"
              body="Indian Digital Personal Data Protection Act 2023. AES-256 encryption at rest. TLS 1.3 in transit. We follow Sunstone's existing data agreements with your college."
            />
          </div>

          <div className="mt-10">
            <PrivacyContinue workspaceBase={base} />
          </div>
        </div>
      </main>

      <footer className="border-t border-zinc-100 px-8 py-4 text-center">
        <span className="text-[11px] font-medium text-zinc-400">
          Sunstone · End-to-end encrypted · DPDP compliant
        </span>
      </footer>
    </div>
  );
}

function PrivacySection({
  icon,
  accent,
  title,
  body,
}: {
  icon: "lock" | "trash" | "shield";
  accent?: "blue";
  title: string;
  body: string;
}) {
  return (
    <div className="flex gap-5 py-6">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          accent === "blue" ? "bg-[#2D5BFF]/10" : "bg-zinc-200/60"
        }`}
      >
        {icon === "lock" && <LockIcon className="h-5 w-5 text-[#2D5BFF]" />}
        {icon === "trash" && <TrashIcon className="h-5 w-5 text-zinc-700" />}
        {icon === "shield" && <ShieldIcon className="h-5 w-5 text-zinc-700" />}
      </div>
      <div>
        <h3 className="mb-1.5 text-[18px] font-semibold text-zinc-900">
          {title}
        </h3>
        <p className="text-[15px] leading-relaxed text-zinc-600">{body}</p>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-zinc-200" />;
}

function ProgressDots({
  step,
  total,
  label,
}: {
  step: number;
  total: number;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 w-1.5 rounded-full ${
              i + 1 === step
                ? "bg-[#2D5BFF]"
                : i + 1 < step
                  ? "bg-[#2D5BFF]/40"
                  : "bg-zinc-200"
            }`}
          />
        ))}
      </div>
      <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
        {label}
      </span>
    </div>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  );
}
function TrashIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
    </svg>
  );
}
function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
