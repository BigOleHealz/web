/**
 * Prisma client singleton.
 *
 * In development, Next.js hot-reload creates many module instances. Attaching
 * the client to `globalThis` ensures only one connection pool is open at a time.
 *
 * Connection URL is read from DATABASE_URL in .env / .env.local (via prisma.config.ts).
 */
import { PrismaClient } from "@/generated/prisma";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "warn", "error"]
        : ["warn", "error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
