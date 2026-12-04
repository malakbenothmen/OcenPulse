import { CheckCircle2, CircleDashed } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Skeleton } from "@/components/ui/display";
import { CATEGORY_LABEL } from "@/features/gamification/domain/activity";
import { communityValidatedPoints } from "@/features/gamification/server/queries";
import { FeelingLucky, SoundToggle } from "@/features/ocean-quest/components/casino-extras";
import { JackpotRing } from "@/features/ocean-quest/components/jackpot-ring";
import { MissionWheel } from "@/features/ocean-quest/components/mission-wheel";
import { MysteryCards } from "@/features/ocean-quest/components/mystery-cards";
import { jackpotEffects, jackpotState } from "@/features/ocean-quest/domain/jackpot";
import { fullDeck } from "@/features/ocean-quest/server/cards";
import { currentOdds, listMyMissions, spinsLeft, todaysHand } from "@/features/ocean-quest/server/service";
import { requireUser } from "@/lib/auth/current-user";
import { getDb } from "@/lib/db/client";
import { runAi } from "@/services/ai";
import { questOracleTask } from "@/services/ai/modules/quest-oracle";

export const metadata = { title: "Ocean Quest" };

const panel = "bg-white p-5 text-ink shadow-lift sm:p-7";

export default function QuestPage() {
  return (
    <div className="relative">
      {/* The arcade sits under the surface: turquoise water lit from above */}
      <div aria-hidden className="surface-water pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[70vh] bg-[radial-gradient(40%_55%_at_20%_0%,rgba(127,211,220,0.35),transparent),radial-gradient(30%_45%_at_82%_0%,rgba(243,201,105,0.14),transparent)]" />
      </div>

      <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label-caps text-teal-300">Ocean Quest · the underwater arcade</p>
          <h1 className="mt-3 chapter-word text-[15vw] text-white sm:text-8xl">
            <span className="block">No stakes.</span> <span className="block text-gold-300">Only waves.</span>
          </h1>
          <p className="mt-5 max-w-xl text-white/90">
            A casino-inspired game where every draw is a way to learn or act for the ocean. No money, no bets, no points ever lost.
          </p>
        </div>
        <div className="on-dark flex flex-wrap gap-2">
          <SoundToggle />
          <FeelingLucky />
        </div>
      </header>

      <Suspense fallback={<Skeleton className="h-[40rem] rounded-sm" />}>
        <Quest />
      </Suspense>
    </div>
  );
}

async function Quest() {
  const user = await requireUser("/quest");
  const db = await getDb();
  const total = await communityValidatedPoints(db);
  const jackpot = jackpotState(total);
  const deck = fullDeck(jackpotEffects(jackpot).deckTier);
  const [odds, spins, missions, hand] = await Promise.all([
    currentOdds(db, user.id),
    spinsLeft(db, user.id),
    listMyMissions(db, user.id),
    todaysHand(db, user.id, deck, (input) => runAi(questOracleTask(input, user.id)), user.gearLevel),
  ]);
  const cards = hand.cardIds.map((id) => deck.find((c) => c.id === id)).filter((c) => c !== undefined);

  return (
    <div className="flex flex-col gap-10 text-white">
      <JackpotRing state={jackpot} />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <section aria-labelledby="wheel-heading" className={panel}>
          <p className="label-caps text-gold-600">Table 01</p>
          <h2 id="wheel-heading" className="mt-1 mb-4 chapter-word text-4xl">
            Mission Wheel
          </h2>
          <MissionWheel odds={odds} spinsLeft={spins.left} />
        </section>

        <section aria-labelledby="missions-heading" className={panel}>
          <p className="label-caps text-teal-600">Your hand</p>
          <h2 id="missions-heading" className="mt-1 mb-4 chapter-word text-4xl">
            Your missions
          </h2>
          {missions.length === 0 ? (
            <div className="rounded-sm border border-dashed border-line p-8 text-center">
              <p className="font-medium">No missions yet</p>
              <p className="mt-1 text-sm text-muted">Spin the wheel to draw your first one.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {missions.map((m) => (
                <li
                  key={m.id}
                  className={
                    m.status === "completed"
                      ? "flex items-start gap-3 border border-teal-600/25 bg-teal-600/[0.05] p-4"
                      : "flex items-start gap-3 border border-gold-600/30 bg-gold-300/15 p-4"
                  }
                >
                  {m.status === "completed" ? <CheckCircle2 className="mt-0.5 size-5 text-teal-600" aria-label="Completed" /> : <CircleDashed className="mt-0.5 size-5 text-gold-300" aria-label="Active" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{m.title}</p>
                    <p className="text-xs text-muted">{m.description}</p>
                    <p className="mt-1 flex flex-wrap gap-2">
                      <Badge tone="outline">{CATEGORY_LABEL[m.category]}</Badge>
                      <Badge tone={m.status === "completed" ? "aqua" : "sun"}>{m.status === "completed" ? `+${m.points} pts earned` : `+${m.points} pts`}</Badge>
                    </p>
                  </div>
                  {m.status === "active" && (
                    <Link href={m.href as "/"} className="text-sm text-teal-600 hover:underline">
                      Go →
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted">Missions complete automatically when you really do the action — confirmations by others count, typing a checkbox does not.</p>
        </section>
      </div>

      <section id="cards" aria-labelledby="cards-heading" className="scroll-mt-24">
        <p className="label-caps text-teal-300">Table 02 · three cards a day</p>
        <h2 id="cards-heading" className="mt-1 mb-4 chapter-word text-4xl text-white sm:text-6xl">
          Today&apos;s Mystery Cards
        </h2>
        <MysteryCards cards={cards} flipped={hand.flipped} intro={hand.intro} engine={hand.engine} />
      </section>
    </div>
  );
}
