import { PrismaClient, Prisma } from "@prisma/client";

/**
 * Prisma singleton with transient-error retry via $extends client extension.
 *
 * Why retry: Supabase pooler (pgbouncer port 6543) occasionally drops idle
 * connections, especially during Next.js dev hot reload. Without retry, a
 * single page load lands a P1001 ("Can't reach database server") into the
 * user's face. With retry, the next attempt picks up a fresh connection.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createClient>;
};

const TRANSIENT_CODES = new Set(["P1001", "P1002", "P1017"]);
const MAX_RETRIES = 2;

function createClient() {
  const base = new PrismaClient({
    log:
      process.env.NODE_ENV === "production"
        ? ["error"]
        : ["error", "warn"],
  });

  return base.$extends({
    query: {
      async $allOperations({ args, query }) {
        let attempt = 0;
        // eslint-disable-next-line no-constant-condition
        while (true) {
          try {
            return await query(args);
          } catch (err) {
            if (
              err instanceof Prisma.PrismaClientKnownRequestError &&
              TRANSIENT_CODES.has(err.code) &&
              attempt < MAX_RETRIES
            ) {
              attempt++;
              await new Promise((r) =>
                setTimeout(r, 100 * Math.pow(2.5, attempt - 1))
              );
              continue;
            }
            throw err;
          }
        }
      },
    },
  });
}

export const db = globalForPrisma.prisma || createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
