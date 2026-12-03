import "server-only";
import path from "node:path";
import { mkdirSync } from "node:fs";
import * as schema from "./schema";
import type { Db } from "./types";

export const MIGRATIONS_FOLDER = path.join(/* turbopackIgnore: true */ process.cwd(), "drizzle");

export function dataDir(): string {
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.DATA_DIR ?? ".data");
}

async function createPgliteDb(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = path.join(dataDir(), "pglite");
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  return db as unknown as Db;
}

async function createPostgresDb(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  const db = drizzle({ client: postgres(url, { max: 10 }), schema });
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  return db as unknown as Db;
}

const globalForDb = globalThis as unknown as { __oceanPulseDb?: Promise<Db> };

/**
 * Lazily opens (and migrates) the database once per process.
 * The promise lives on globalThis so dev HMR does not open a second PGlite
 * instance on the same data directory.
 */
export function getDb(): Promise<Db> {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    // A DB read during `next build` means a component escaped its <Suspense>
    // boundary / connection() call. Fail loudly instead of touching .data.
    throw new Error("getDb() called during next build: move the read behind connection() or cookies().");
  }
  if (!globalForDb.__oceanPulseDb) {
    const url = process.env.DATABASE_URL;
    globalForDb.__oceanPulseDb = (url ? createPostgresDb(url) : createPgliteDb()).catch((error) => {
      globalForDb.__oceanPulseDb = undefined;
      throw error;
    });
  }
  return globalForDb.__oceanPulseDb;
}
