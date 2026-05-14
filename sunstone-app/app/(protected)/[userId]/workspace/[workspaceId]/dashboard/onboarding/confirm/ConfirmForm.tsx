"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { confirmProfile } from "@/app/actions/sunstone-onboarding";

const BRANCHES = [
  "BTech Computer Science",
  "BTech Electronics & Communication",
  "BTech Information Technology",
  "BTech Mechanical",
  "BTech Civil",
  "BTech Electrical",
  "BTech AI / ML",
  "BTech Data Science",
  "BBA",
  "BBA - Finance",
  "BCA",
  "BSc Computer Science",
  "BSc Data Science",
  "Other",
];

interface Props {
  workspaceBase: string;
  defaultName: string;
  defaultBranch: string;
  defaultSemester: number;
  defaultEnrollmentYear: number;
  defaultExpectedGradYear: number;
  campus: { id: string; name: string; city: string } | null;
}

export default function ConfirmForm({
  workspaceBase,
  defaultName,
  defaultBranch,
  defaultSemester,
  defaultEnrollmentYear,
  defaultExpectedGradYear,
  campus,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(defaultName);
  const [branch, setBranch] = useState(defaultBranch);
  const [semester, setSemester] = useState(defaultSemester);
  const [enrollmentYear, setEnrollmentYear] = useState(defaultEnrollmentYear);
  const [expectedGradYear, setExpectedGradYear] = useState(
    defaultExpectedGradYear
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await confirmProfile({
        name,
        branch,
        campusId: campus?.id,
        semester,
        enrollmentYear,
        expectedGradYear,
      });
      router.push(`${workspaceBase}/onboarding/privacy`);
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
            S
          </div>
        </div>
        <ProgressDots step={2} total={5} label="Confirm who you are" />
        <Link
          href={workspaceBase}
          className="text-xs font-medium text-zinc-500 hover:text-zinc-700"
        >
          Save and come back later
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-[720px]">
          <p className="mb-8 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#2D5BFF]">
            Step 1 · Confirm who you are
          </p>
          <h1 className="mb-2 text-4xl font-semibold tracking-tight text-zinc-900">
            We have your details. Confirm or edit.
          </h1>
          <p className="mb-10 text-[17px] text-zinc-600">
            Pulled from your Sunstone account. Edit anything that's wrong
            before we begin.
          </p>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-[#F5F5F5] p-10"
          >
            <div className="space-y-5">
              <Field
                label="Full name"
                value={name}
                onChange={setName}
                disabled={pending}
              />

              <div>
                <Label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Stream / Branch
                </Label>
                <select
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  disabled={pending}
                  className="mt-1.5 h-14 w-full rounded-xl border border-zinc-200 bg-white px-4 text-base focus:border-[#2D5BFF] focus:outline-none disabled:opacity-50"
                >
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <Field
                label="College"
                value={campus?.name ?? "Not assigned"}
                onChange={() => {}}
                disabled
                hint={campus ? campus.city : undefined}
              />

              <div className="grid grid-cols-3 gap-3">
                <NumberField
                  label="Semester"
                  value={semester}
                  onChange={setSemester}
                  min={1}
                  max={10}
                  disabled={pending}
                />
                <NumberField
                  label="Enrolled in"
                  value={enrollmentYear}
                  onChange={setEnrollmentYear}
                  min={2018}
                  max={2030}
                  disabled={pending}
                />
                <NumberField
                  label="Expected grad"
                  value={expectedGradYear}
                  onChange={setExpectedGradYear}
                  min={2024}
                  max={2032}
                  disabled={pending}
                />
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-12 rounded-full border-zinc-200"
                onClick={() => router.back()}
                disabled={pending}
              >
                ← Back
              </Button>
              <Button
                type="submit"
                className="h-12 rounded-full bg-[#2D5BFF] px-8 text-white hover:bg-[#1E47D9]"
                disabled={pending}
              >
                {pending ? "Saving…" : "Continue →"}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <div>
      <Label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="mt-1.5 h-14 rounded-xl border-zinc-200 bg-white text-base"
      />
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  disabled?: boolean;
}) {
  return (
    <div>
      <Label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </Label>
      <Input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value) || min)}
        disabled={disabled}
        className="mt-1.5 h-14 rounded-xl border-zinc-200 bg-white text-base"
      />
    </div>
  );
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
