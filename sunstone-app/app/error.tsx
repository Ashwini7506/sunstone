"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";

/**
 * App-level error boundary. Next.js renders this for any unhandled error in
 * the (protected) or (public) route groups. Per-route error.tsx files can
 * override for more specific recovery.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production this would go to Sentry / Datadog
    console.error("[GlobalError]", {
      message: error.message,
      digest: error.digest,
      stack: error.stack,
    });
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-6 rounded-full bg-rose-50 p-4 dark:bg-rose-950/30">
        <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />
      </div>
      <h2 className="mb-2 text-2xl font-semibold tracking-tight">
        Something went wrong
      </h2>
      <p className="mb-6 max-w-md text-sm text-muted-foreground">
        The page hit an unexpected error. The team has been notified. You can
        try again — most issues resolve on retry.
      </p>
      {error.digest && (
        <p className="mb-6 font-mono text-xs text-muted-foreground">
          Error ID: {error.digest}
        </p>
      )}
      <div className="flex gap-3">
        <Button onClick={reset} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Try again
        </Button>
        <Button
          variant="outline"
          onClick={() => (window.location.href = "/")}
        >
          Go home
        </Button>
      </div>
    </div>
  );
}
