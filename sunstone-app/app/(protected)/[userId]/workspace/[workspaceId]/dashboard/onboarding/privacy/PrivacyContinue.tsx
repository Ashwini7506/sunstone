"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { captureInitialConsent } from "@/app/actions/sunstone-onboarding";

export default function PrivacyContinue({
  workspaceBase,
}: {
  workspaceBase: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function go() {
    startTransition(async () => {
      await captureInitialConsent();
      router.push(`${workspaceBase}/onboarding/questionnaire/1`);
    });
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        onClick={go}
        disabled={pending}
        size="lg"
        className="h-14 w-full max-w-md rounded-full bg-[#2D5BFF] text-base font-semibold text-white hover:bg-[#1E47D9]"
      >
        {pending ? "Setting up…" : "Got it, let's start →"}
      </Button>
      <a
        href="/help-center"
        target="_blank"
        rel="noopener"
        className="text-sm text-zinc-500 hover:text-zinc-700"
      >
        Read full privacy policy
      </a>
    </div>
  );
}
