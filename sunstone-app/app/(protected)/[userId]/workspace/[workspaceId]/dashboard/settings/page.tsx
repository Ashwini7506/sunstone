import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";

export default async function SettingsPage() {
  const user = await getCurrentUserServer();
  const consents = await db.consent.findMany({
    where: { userId: user.id },
  });

  const consentMap = Object.fromEntries(
    consents.map((c) => [c.type, c.state === "GRANTED"])
  );

  const TOGGLES: { type: string; label: string; description: string }[] = [
    {
      type: "CREDENTIAL_PUBLIC",
      label: "Sunstone Verified Credential is public",
      description:
        "Anyone with the URL can view your Score and 3-5 evidence highlights.",
    },
    {
      type: "LINKEDIN_BADGE",
      label: "Show on LinkedIn",
      description: "Pin the credential badge to your LinkedIn profile.",
    },
    {
      type: "RECRUITER_LOOKUP",
      label: "Recruiter Lookup Tool visibility",
      description: "Allow recruiters to look up your profile by name.",
    },
    {
      type: "ATS_ENRICHMENT",
      label: "ATS Enrichment",
      description:
        "Sunstone enriches your Score in recruiter ATSes when they add you.",
    },
  ];

  return (
    <main className="mx-auto max-w-[1080px] px-10 py-10">
      <h1 className="mb-8 text-5xl font-bold uppercase tracking-tight text-zinc-900">
        Settings
      </h1>

      <div className="space-y-5">
        {/* Profile */}
        <section className="rounded-3xl bg-[#F5F5F5] p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            Profile
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <KV label="Name" value={user.name} />
            <KV label="Email" value={user.email} />
            <KV label="Branch" value={user.branch ?? "—"} />
            <KV
              label="Semester"
              value={user.semester ? `Sem ${user.semester}` : "—"}
            />
            <KV
              label="Target roles"
              value={(user.targetRoles ?? []).join(" · ") || "—"}
            />
            <KV
              label="Onboarded"
              value={
                user.questionnaireCompletedAt
                  ? new Date(user.questionnaireCompletedAt).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "short", year: "numeric" }
                    )
                  : "—"
              }
            />
          </div>
        </section>

        {/* Privacy toggles */}
        <section className="rounded-3xl bg-[#F5F5F5] p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            What's shared
          </p>
          <ul className="mt-4 divide-y divide-zinc-200">
            {TOGGLES.map((t) => {
              const on = consentMap[t.type] ?? false;
              return (
                <li key={t.type} className="flex items-start gap-4 py-4">
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-zinc-900">
                      {t.label}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-zinc-600">
                      {t.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <span
                      className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 ${
                        on ? "bg-[#2D5BFF]" : "bg-zinc-300"
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 rounded-full bg-white shadow-sm transition ${
                          on ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* DPDP actions */}
        <section className="rounded-3xl bg-[#F5F5F5] p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            Your data
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button className="rounded-xl bg-white px-5 py-4 text-left transition hover:bg-zinc-50">
              <p className="text-[14px] font-semibold text-zinc-900">
                Export your data
              </p>
              <p className="mt-1 text-[12px] text-zinc-600">
                Full JSON dump · delivered within 24 hours
              </p>
            </button>
            <button className="rounded-xl bg-white px-5 py-4 text-left transition hover:bg-zinc-50">
              <p className="text-[14px] font-semibold text-zinc-900">
                Search & delete portfolio entries
              </p>
              <p className="mt-1 text-[12px] text-zinc-600">
                Deletion cascades — evidence + AI training exclusion
              </p>
            </button>
          </div>
        </section>

        {/* Delete account */}
        <section className="rounded-3xl border-l-4 border-[#C75024] bg-[#FBE7DE]/40 p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#C75024]">
            Delete account
          </p>
          <p className="mt-3 text-[14px] text-zinc-700">
            Removes your Sunstone Employment Readiness account and all linked
            data. Your Sunstone college account is separate and will not be
            affected. Cannot be undone.
          </p>
          <button className="mt-5 rounded-full bg-[#C75024] px-6 py-3 text-[13px] font-semibold text-white hover:bg-[#A8401C]">
            Delete my account
          </button>
        </section>
      </div>
    </main>
  );
}

function KV({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[1px] text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-[14px] text-zinc-900">{value}</p>
    </div>
  );
}
