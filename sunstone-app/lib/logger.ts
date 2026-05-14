/**
 * Structured logger. Replaces scattered console.log calls. In production
 * this should ship to Datadog / Sentry; in dev it's pretty-printed.
 *
 * Usage:
 *   log.info("user.login", { userId, ip });
 *   log.warn("score.drift", { metric, deviation });
 *   log.error("api.failure", err, { route: "/api/foo" });
 */

type LogLevel = "debug" | "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const MIN_LEVEL: LogLevel = (process.env.LOG_LEVEL as LogLevel) || "info";

function shouldLog(level: LogLevel): boolean {
  return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[MIN_LEVEL];
}

function emit(level: LogLevel, event: string, ctx?: LogContext, err?: Error) {
  if (!shouldLog(level)) return;

  const record = {
    level,
    event,
    ts: new Date().toISOString(),
    ...(ctx ?? {}),
    ...(err ? { err: { name: err.name, message: err.message, stack: err.stack } } : {}),
  };

  // In production, JSON to stdout — collectors (Datadog, Vercel) parse this.
  // In dev, pretty-print for readability.
  if (process.env.NODE_ENV === "production") {
    console[level === "debug" ? "log" : level](JSON.stringify(record));
  } else {
    const icon = level === "error" ? "✗" : level === "warn" ? "⚠" : level === "info" ? "·" : "›";
    console[level === "debug" ? "log" : level](
      `${icon} ${event}`,
      Object.keys(record).length > 3 ? record : ""
    );
  }
}

export const log = {
  debug: (event: string, ctx?: LogContext) => emit("debug", event, ctx),
  info: (event: string, ctx?: LogContext) => emit("info", event, ctx),
  warn: (event: string, ctx?: LogContext) => emit("warn", event, ctx),
  error: (event: string, err?: Error | unknown, ctx?: LogContext) =>
    emit("error", event, ctx, err instanceof Error ? err : undefined),
};

/** Helper to wrap an API handler so all errors get logged consistently. */
export async function logged<T>(
  event: string,
  fn: () => Promise<T>,
  ctx?: LogContext
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    log.info(`${event}.ok`, { ...ctx, ms: Date.now() - start });
    return result;
  } catch (err) {
    log.error(`${event}.fail`, err, { ...ctx, ms: Date.now() - start });
    throw err;
  }
}
