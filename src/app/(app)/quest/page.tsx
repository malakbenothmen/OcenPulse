import { CheckCircle2, CircleDashed } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState, PageHeader } from "@/components/shared/page-header";
import { Badge, Card, Skeleton } from "@/components/ui/display";
import { CATEGORY_LABEL } from "@/features/gamification/domain/activity";
import { communityValidatedPoints } from "@/features/gamification/server/queries";
import { FeelingLucky, SoundToggle } from "@/features/ocean-quest/components/casino-extras";
import { JackpotBar } from "@/features/ocean-quest/components/jackpot-bar";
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

export default function QuestPage() {
  return (
    <>
      <PageHeader
        eyebrow="Ocean Quest"
        title="No stakes. Only waves."
        description="A casino-inspired game where every draw is a way to learn or act for the ocean. No money, no bets, no points ever lost."
        actions={
          <>
            <SoundToggle />
            <FeelingLucky />
          </>
        }
      />
      <Suspense fallback={<Skeleton className="h-[40rem]" />}>
        <Quest />
      </Suspense>
    </>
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
    <div className="flex flex-col gap-8">
      <JackpotBar state={jackpot} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card className="flex flex-col gap-4">
          <h2 className="font-display text-2xl">Mission Wheel</h2>
          <MissionWheel odds={odds} spinsLeft={spins.left} />
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="font-display text-2xl">Your missions</h2>
          {missions.length === 0 ? (
            <EmptyState title="No missions yet" description="Spin the wheel to draw your first one." />
          ) : (
            <ul className="flex flex-col gap-3">
              {missions.map((m) => (
                <li key={m.id} className="flex items-start gap-3 rounded-2xl border border-white/10 p-4">
                  {m.status === "completed" ? <CheckCircle2 className="mt-0.5 size-5 text-aqua-300" aria-label="Completed" /> : <CircleDashed className="mt-0.5 size-5 text-sun-300" aria-label="Active" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{m.title}</p>
                    <p className="text-xs text-mist">{m.description}</p>
                    <p className="mt-1 flex flex-wrap gap-2">
                      <Badge tone="outline">{CATEGORY_LABEL[m.category]}</Badge>
                      <Badge tone={m.status === "completed" ? "aqua" : "sun"}>{m.status === "completed" ? `+${m.points} pts earned` : `+${m.points} pts`}</Badge>
                    </p>
                  </div>
                  {m.status === "active" && (
                    <Link href={m.href as "/"} className="text-sm text-aqua-300 hover:underline">
                      Go →
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-mist">Missions complete automatically when you really do the action — confirmations by others count, typing a checkbox does not.</p>
        </Card>
      </div>
      <section id="cards" aria-labelledby="cards-heading" className="scroll-mt-24">
        <h2 id="cards-heading" className="mb-3 font-display text-2xl">
          Today&apos;s Mystery Cards
        </h2>
        <MysteryCards cards={cards} flipped={hand.flipped} intro={hand.intro} engine={hand.engine} />
      </section>
    </div>
  );
}
