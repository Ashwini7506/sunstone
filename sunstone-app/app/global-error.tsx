"use client";

/**
 * Last-resort error boundary. Renders when even the root layout throws.
 * Must include <html> and <body> tags itself.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            fontFamily: "system-ui, -apple-system, sans-serif",
            backgroundColor: "#FFFFFF",
            color: "#0A0A0A",
          }}
        >
          <h1 style={{ fontSize: "24px", fontWeight: 600, marginBottom: 8 }}>
            Critical error
          </h1>
          <p style={{ marginBottom: 16, color: "#666" }}>
            The application crashed at the root level. Please refresh.
          </p>
          {error.digest && (
            <p style={{ fontFamily: "monospace", fontSize: 11, marginBottom: 16 }}>
              {error.digest}
            </p>
          )}
          <button
            onClick={reset}
            style={{
              padding: "10px 20px",
              backgroundColor: "#2D5BFF",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 999,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Refresh
          </button>
        </div>
      </body>
    </html>
  );
}
