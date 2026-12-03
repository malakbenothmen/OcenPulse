import { sql } from "drizzle-orm";
import { hashPassword } from "@/lib/auth/password";
import { profiles, spots, users } from "../schema";
import type { Db, Tx } from "../types";
import { DEMO_PASSWORD, DEMO_USERS } from "./demo-accounts";
import { SEED_SPOTS, type SpotKey } from "./spots";

export type SeedContext = {
  tx: Tx;
  userIds: Record<string, string>;
  spotIds: Record<SpotKey, string>;
};

export async function seedIfEmpty(db: Db): Promise<boolean> {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
  if (count > 0) return false;
  await seedDemoData(db);
  return true;
}

export async function seedDemoData(db: Db): Promise<void> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  await db.transaction(async (tx) => {
    const spotRows = await tx
      .insert(spots)
      .values(SEED_SPOTS.map((s) => ({ name: s.name, city: s.city, country: s.country, lat: s.lat, lng: s.lng })))
      .returning({ id: spots.id, name: spots.name });
    const spotIds = Object.fromEntries(
      SEED_SPOTS.map((s) => [s.key, spotRows.find((r) => r.name === s.name)!.id]),
    ) as Record<SpotKey, string>;

    const userIds: Record<string, string> = {};
    for (const demo of DEMO_USERS) {
      const [user] = await tx.insert(users).values({ email: demo.email, passwordHash }).returning({ id: users.id });
      userIds[demo.key] = user.id;
      await tx.insert(profiles).values({
        id: user.id,
        displayName: demo.name,
        avatar: demo.avatar,
        gearLevel: demo.gearLevel,
        homeSpotId: demo.key === "marc" || demo.key === "ines" ? spotIds.biarritz : spotIds.hammamet,
      });
    }

    const ctx: SeedContext = { tx, userIds, spotIds };
    // Module demo data, in dependency order (each module adds its seeder here).
    void ctx;
  });
}
