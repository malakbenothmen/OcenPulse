import { CheckCircle2, CircleDashed, Sparkles, Star, Trophy } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, Skeleton } from "@/components/ui/display";
import { CATEGORY_LABEL } from "@/features/gamification/domain/activity";
import { communityValidatedPoints, getUserProgress, weeklyUserLeaderboard } from "@/features/gamification/server/queries";
import { AvatarChip } from "@/features/identity/components/avatar-chip";
import { FeelingLucky, SoundToggle } from "@/features/ocean-quest/components/casino-extras";
import { JackpotRing } from "@/features/ocean-quest/components/jackpot-ring";
import { CATEGORY_COLOR, QuestArena } from "@/features/ocean-quest/components/quest-arena";
import { MysteryCards } from "@/features/ocean-quest/components/mystery-cards";
import { JACKPOT_TIERS, jackpotEffects, jackpotState } from "@/features/ocean-quest/domain/jackpot";
import { tableCards } from "@/features/ocean-quest/domain/table-cards";
import { fullDeck } from "@/features/ocean-quest/server/cards";
import { currentOdds, listMyMissions, spinsLeft, todaysHand } from "@/features/ocean-quest/server/service";
import { requireUser } from "@/lib/auth/current-user";
import { getDb } from "@/lib/db/client";
import { runAi } from "@/services/ai";
import { questOracleTask } from "@/services/ai/modules/quest-oracle";

export const metadata = { title: "Ocean Quest" };

const panel = "bg-white p-5 text-ink shadow-lift sm:p-7";
const JACKPOT_MAX = JACKPOT_TIERS[JACKPOT_TIERS.length - 1].points;

export default function QuestPage() {
  return (
    <div className="relative">
      {/* Below the stage the page stays under water */}
      <div aria-hidden className="surface-water pointer-events-none fixed inset-0 -z-10" />
      <Suspense fallback={<Skeleton className="h-[46rem] bg-water-800/40" />}>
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
  const [odds, spins, missions, hand, progress, heroes] = await Promise.all([
    currentOdds(db, user.id),
    spinsLeft(db, user.id),
    listMyMissions(db, user.id),
    todaysHand(db, user.id, deck, (input) => runAi(questOracleTask(input, user.id)), user.gearLevel),
    getUserProgress(db, user.id),
    weeklyUserLeaderboard(db, new Date(), 50),
  ]);
  const cards = hand.cardIds.map((id) => deck.find((c) => c.id === id)).filter((c) => c !== undefined);
  const level = progress.level;

  const intro = (
    <>
      <Sparkles className="size-7 text-teal-300 drop-shadow-[0_0_10px_rgba(127,211,220,0.9)]" aria-hidden />
      <h1 id="quest-title" className="chapter-word mt-3 text-5xl">
        Ocean Quest
      </h1>
      <p className="label-caps mt-2 text-teal-300">Spin. Discover. Take action.</p>
      <p className="mt-3 text-sm text-white/85">No stakes, only waves: free to play, nothing to bet — every draw is a way to learn or act for the ocean.</p>
      <div className="mt-5 border border-white/15 bg-white/5 p-3">
        <p className="flex items-baseline gap-2">
          <Star className="size-4 self-center fill-gold-300 text-gold-300" aria-hidden />
          <span className="chapter-word text-2xl tabular-nums">{level.points}</span>
          <span className="text-sm text-white/75">{level.nextAt ? `/ ${level.nextAt} pts` : "pts"}</span>
          <span className="label-caps ml-auto text-[0.58rem] text-white/75">
            Level {level.level} · {level.name}
          </span>
        </p>
        <div className="mt-2 h-1.5 bg-white/15" role="progressbar" aria-label="Your progress to the next level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)}>
          <div className="h-full bg-[linear-gradient(90deg,#7fd3dc,#f3c969)]" style={{ width: `${Math.round(level.progress * 100)}%` }} />
        </div>
      </div>
    </>
  );

  const jackpotPanel = (
    <>
      <p className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full border border-gold-300/70 bg-gold-300/15 shadow-[0_0_18px_rgba(243,201,105,0.45)]">
          <Trophy className="size-5 text-gold-300" aria-hidden />
        </span>
        <span className="chapter-word text-2xl">Community Jackpot</span>
      </p>
      <p className="mt-4">
        <span className="chapter-word text-4xl text-gold-300 tabular-nums">{total.toLocaleString("en-GB")}</span>
        <span className="text-sm text-white/75"> / {JACKPOT_MAX.toLocaleString("en-GB")} pts</span>
      </p>
      <div className="mt-2 h-1.5 bg-white/15" aria-hidden>
        <div className="h-full bg-[linear-gradient(90deg,#7fd3dc,#f3c969)] shadow-[0_0_12px_rgba(127,211,220,0.8)]" style={{ width: `${Math.min(100, (total / JACKPOT_MAX) * 100)}%` }} />
      </div>
      <p className="mt-3 text-xs text-white/85">{jackpot.next ? `Next unlock at ${jackpot.next.points.toLocaleString("en-GB")} pts: ${jackpot.next.reward}` : "Every unlock reached — together."}</p>
      {heroes.length > 0 && (
        <div className="mt-4 flex items-center gap-3">
          <span className="flex -space-x-2">
            {heroes.slice(0, 4).map((h) => (
              <AvatarChip key={h.userId} avatar={h.avatar} size="sm" label={h.name} className="ring-2 ring-water-900" />
            ))}
          </span>
          <span className="text-xs text-white/85">
            {heroes.length > 4 ? `+${heroes.length - 4} · ` : ""}this week&apos;s ocean heroes
          </span>
        </div>
      )}
      <a href="#jackpot" className="label-caps mt-4 inline-block text-teal-300 hover:text-white">
        See every unlock ↓
      </a>
    </>
  );

  return (
    <div className="flex flex-col gap-12 text-white">
      <QuestArena
        spinsLeft={spins.left}
        cards={tableCards(missions, odds)}
        intro={intro}
        jackpot={jackpotPanel}
        extras={
          <>
            <SoundToggle />
            <FeelingLucky />
          </>
        }
      />

      <div id="quest-deeper" className="grid scroll-mt-24 gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="missions-heading" className={panel}>
          <p className="label-caps text-teal-600">Your hand</p>
          <h2 id="missions-heading" className="chapter-word mt-1 mb-5 text-4xl">
            Your missions
          </h2>
          {missions.length === 0 ? (
            <div className="bg-paper p-8 text-center">
              <p className="font-mono font-extrabold">No missions yet</p>
              <p className="mt-1 text-sm text-muted">Spin the wheel to draw your first one.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {missions.map((m) => (
                <li key={m.id} className={m.status === "completed" ? "flex items-start gap-3 border border-line bg-paper p-4" : "flex items-start gap-3 border border-gold-600/30 bg-gold-300/15 p-4"}>
                  {m.status === "completed" ? <CheckCircle2 className="mt-0.5 size-5 text-teal-600" aria-label="Completed" /> : <CircleDashed className="mt-0.5 size-5 text-gold-600" aria-label="Active" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-mono font-extrabold">{m.title}</p>
                    <p className="text-xs text-muted">{m.description}</p>
                    <p className="mt-2 flex flex-wrap gap-2">
                      <Badge tone="outline">{CATEGORY_LABEL[m.category]}</Badge>
                      <Badge tone={m.status === "completed" ? "aqua" : "sun"}>{m.status === "completed" ? `+${m.points} pts earned` : `+${m.points} pts`}</Badge>
                    </p>
                  </div>
                  {m.status === "active" && (
                    <Link href={m.href as "/"} className="label-caps text-teal-600 hover:underline">
                      Go →
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted">Missions complete automatically when you really do the action — confirmations by others count, typing a checkbox does not.</p>
        </section>

        <section aria-labelledby="odds-heading" className={panel}>
          <p className="label-caps text-teal-600">Table 01</p>
          <h2 id="odds-heading" className="chapter-word mt-1 mb-5 text-4xl">
            Your odds
          </h2>
          <table className="w-full text-sm">
            <caption className="mb-3 text-left text-xs text-muted">Your odds (personalised: areas you explored least weigh more)</caption>
            <tbody>
              {odds.map((o) => (
                <tr key={o.category} className="border-t border-line">
                  <th scope="row" className="py-2.5 text-left font-normal">
                    <span className="mr-2 inline-block size-2.5 align-middle" style={{ background: CATEGORY_COLOR[o.category] }} aria-hidden />
                    {CATEGORY_LABEL[o.category]}
                  </th>
                  <td className="py-2.5 text-right tabular-nums">
                    <span className="mr-3 inline-block h-1.5 w-24 overflow-hidden bg-ink/10 align-middle" aria-hidden>
                      <span className="block h-full" style={{ width: `${o.probability * 100}%`, background: CATEGORY_COLOR[o.category] }} />
                    </span>
                    {(o.probability * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div id="jackpot" className="scroll-mt-24">
        <JackpotRing state={jackpot} />
      </div>

      <section id="cards" aria-labelledby="cards-heading" className="scroll-mt-24 pb-8">
        <p className="label-caps text-teal-300">Table 02 · three cards a day</p>
        <h2 id="cards-heading" className="chapter-word mt-1 mb-5 text-4xl text-white sm:text-6xl">
          Today&apos;s Mystery Cards
        </h2>
        <MysteryCards cards={cards} flipped={hand.flipped} intro={hand.intro} engine={hand.engine} />
      </section>
    </div>
  );
}
