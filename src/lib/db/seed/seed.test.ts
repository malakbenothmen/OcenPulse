import { sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { createTestDb } from "@/test/db";
import { campaignImpactReports, campaigns, groups, users } from "../schema";
import type { Db } from "../types";
import { seedIfEmpty } from "./index";

const count = async (db: Db, table: typeof users | typeof groups | typeof campaigns) =>
  (await db.select({ n: sql<number>`count(*)::int` }).from(table))[0].n;

describe("demo seed", () => {
  let db: Db;
  beforeAll(async () => {
    db = await createTestDb();
    await seedIfEmpty(db);
  });

  it("creates users, groups and campaigns through the real services", async () => {
    expect(await count(db, users)).toBe(6);
    expect(await count(db, groups)).toBe(3);
    expect(await count(db, campaigns)).toBe(6);
  });

  it("covers verified, declared, ongoing and upcoming campaigns, all flagged as demo", async () => {
    const reports = await db.select({ status: campaignImpactReports.status, isDemo: campaignImpactReports.isDemo }).from(campaignImpactReports);
    expect(reports.map((r) => r.status).sort()).toEqual(["declared", "verified"]);
    expect(reports.every((r) => r.isDemo)).toBe(true);
    const rows = await db.select({ isDemo: campaigns.isDemo, startsAt: campaigns.startsAt }).from(campaigns);
    expect(rows.every((r) => r.isDemo)).toBe(true);
    expect(rows.filter((r) => r.startsAt > new Date()).length).toBe(3);
  });

  it("is idempotent", async () => {
    await seedIfEmpty(db);
    expect(await count(db, campaigns)).toBe(6);
  });
});
