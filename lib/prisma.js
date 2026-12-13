import { PrismaClient } from "@prisma/client";
import { withAccelerate } from "@prisma/extension-accelerate";

// Prevent multiple Prisma Client instances in dev (Next.js hot reload)
const globalForPrisma = globalThis;

// withAccelerate() is required when DATABASE_URL is a Vercel "Prisma Postgres"
// connection string (prisma+postgres://...). It's a harmless no-op if you're
// instead using a plain postgres:// URL (e.g. Supabase/Neon) — safe either way.
export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  }).$extends(withAccelerate());

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
