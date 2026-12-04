import { Coins, Lock, Unlock } from "lucide-react";
import { Card } from "@/components/ui/display";
import { cn } from "@/lib/utils";
import { JACKPOT_TIERS, type JackpotState } from "../domain/jackpot";

/** Community Jackpot: a collective progress bar of validated points — non-monetary unlocks only. */
export function JackpotBar({ state }: { state: JackpotState }) {
  const max = JACKPOT_TIERS[JACKPOT_TIERS.length - 1].points;
  const pct = Math.min(100, (state.total / max) * 100);
  return (
    <Card className="border-sun-300/30 bg-gradient-to-r from-sun-300/10 via-navy-800/60 to-navy-800/60">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <Coins className="size-6 text-sun-300" aria-hidden /> Ocean Community Jackpot
          </h2>
          <p className="mt-1 text-sm text-mist">Every validated action by anyone fills the pot. No money involved — unlocks are shared features.</p>
        </div>
        <p className="font-display text-4xl text-sun-300 tabular-nums">
          {state.total.toLocaleString("en-GB")} <span className="text-base text-mist">/ {max.toLocaleString("en-GB")} pts</span>
        </p>
      </div>
      <div className="relative mt-5 h-4 rounded-full bg-white/10" role="progressbar" aria-label="Community Jackpot" aria-valuemin={0} aria-valuemax={max} aria-valuenow={state.total}>
        <div className="h-full rounded-full bg-gradient-to-r from-ocean-500 via-aqua-300 to-sun-300 transition-[width] duration-1000" style={{ width: `${pct}%` }} />
        {JACKPOT_TIERS.map((t) => (
          <span key={t.points} className="absolute top-1/2 h-6 w-0.5 -translate-y-1/2 bg-sand-100/60" style={{ left: `${(t.points / max) * 100}%` }} aria-hidden />
        ))}
      </div>
      <ol className="mt-5 grid gap-2 sm:grid-cols-5">
        {JACKPOT_TIERS.map((t, i) => {
          const reached = i < state.reached;
          return (
            <li key={t.points} className={cn("rounded-xl border p-3 text-xs", reached ? "border-sun-300/50 bg-sun-300/10" : "border-white/10")}>
              <p className="flex items-center gap-1 font-semibold">
                {reached ? <Unlock className="size-3.5 text-sun-300" aria-hidden /> : <Lock className="size-3.5 text-mist" aria-hidden />}
                {t.points.toLocaleString("en-GB")} pts {reached && <span className="sr-only">(unlocked)</span>}
              </p>
              <p className="mt-1 text-mist">{t.reward}</p>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
