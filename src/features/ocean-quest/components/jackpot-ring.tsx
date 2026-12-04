"use client";

import { Coins, Lock, Unlock } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { CountUp } from "@/components/shared/motion/scroll-choreography";
import { cn } from "@/lib/utils";
import { JACKPOT_TIERS, type JackpotState } from "../domain/jackpot";

const R = 92;
const MAX = JACKPOT_TIERS[JACKPOT_TIERS.length - 1].points;

// Rounded so server (Node) and browser trig agree during hydration.
const round = (n: number) => Math.round(n * 1000) / 1000;

function polar(fraction: number, radius: number) {
  const a = fraction * Math.PI * 2 - Math.PI / 2;
  return { x: round(Math.cos(a) * radius), y: round(Math.sin(a) * radius) };
}

/**
 * Community Jackpot as an illuminated ring: validated points from everyone fill
 * it, milestones light up when reached. Non-monetary unlocks only.
 */
export function JackpotRing({ state }: { state: JackpotState }) {
  const reduce = useReducedMotion();
  const pct = Math.min(1, state.total / MAX);
  return (
    <section aria-labelledby="jackpot-heading" className="relative overflow-hidden bg-white p-6 text-ink shadow-lift sm:p-8">
      <div className="grid items-center gap-8 lg:grid-cols-[20rem_1fr]">
        <div
          className="relative mx-auto aspect-square w-full max-w-[20rem]"
          role="progressbar"
          aria-label="Community Jackpot"
          aria-valuemin={0}
          aria-valuemax={MAX}
          aria-valuenow={state.total}
        >
          <svg viewBox="-120 -120 240 240" className="size-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="jackpot-arc" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#1592a6" />
                <stop offset="0.6" stopColor="#2bb5a7" />
                <stop offset="1" stopColor="#f3c969" />
              </linearGradient>
            </defs>
            <circle r="112" fill="none" stroke="#94620a" strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="1.5 6" className="origin-center animate-[spin_60s_linear_infinite] [transform-box:fill-box] motion-reduce:animate-none" />
            {Array.from({ length: 60 }, (_, i) => {
              const p = polar(i / 60, 104);
              const q = polar(i / 60, i % 5 === 0 ? 99 : 101);
              return <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#0d1316" strokeOpacity={i % 5 === 0 ? 0.35 : 0.14} strokeWidth="0.8" />;
            })}
            <circle r={R} fill="none" stroke="#0d1316" strokeOpacity="0.07" strokeWidth="12" />
            <g transform="rotate(-90)">
              <motion.circle
                r={R}
                fill="none"
                stroke="url(#jackpot-arc)"
                strokeWidth="12"
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 6px rgba(21,146,166,0.45))" }}
                initial={reduce ? false : { pathLength: 0 }}
                whileInView={{ pathLength: Math.max(pct, 0.002) }}
                viewport={{ once: true }}
                transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
              />
            </g>
            {JACKPOT_TIERS.map((t, i) => {
              const reached = i < state.reached;
              const f = t.points / MAX;
              const node = polar(f, R);
              const label = polar(f, 118);
              return (
                <g key={t.points}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="7"
                    fill={reached ? "#f3c969" : "#ffffff"}
                    stroke={reached ? "#94620a" : "#0d1316"}
                    strokeOpacity={reached ? 0.9 : 0.35}
                    strokeWidth="1.5"
                    style={reached ? { filter: "drop-shadow(0 0 6px #f3c969)" } : undefined}
                  />
                  <text x={f === 1 ? -6 : label.x} y={label.y + 3} textAnchor={f === 1 || f > 0.55 ? "end" : f < 0.45 ? "start" : "middle"} fontSize="8" fontFamily="var(--font-jetbrains), monospace" fill={reached ? "#94620a" : "#5b6870"}>
                    {t.points >= 1000 ? `${t.points / 1000}k` : t.points}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <Coins className="size-6 text-gold-600" aria-hidden />
            <CountUp value={state.total} className="chapter-word mt-1 text-6xl text-gold-600 tabular-nums" />
            <p className="font-mono text-[10px] tracking-[0.25em] text-muted uppercase">of {MAX.toLocaleString("en-GB")} pts</p>
          </div>
        </div>

        <div>
          <p className="label-caps text-gold-600">Shared pot · no money</p>
          <h2 id="jackpot-heading" className="chapter-word mt-2 text-4xl sm:text-5xl">
            Ocean Community Jackpot
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted">Every validated action by anyone fills the pot. No money involved — unlocks are shared features.</p>
          {state.next && (
            <p className="mt-3 text-sm">
              Next unlock at <strong className="text-gold-600">{state.next.points.toLocaleString("en-GB")} pts</strong>: {state.next.reward}
            </p>
          )}
          <ol className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {JACKPOT_TIERS.map((t, i) => {
              const reached = i < state.reached;
              return (
                <li key={t.points} className={cn("rounded-sm border p-3 text-xs transition-colors", reached ? "border-gold-600/40 bg-gold-300/25" : "border-line bg-paper")}>
                  <p className="flex items-center gap-1 font-semibold">
                    {reached ? <Unlock className="size-3.5 text-gold-600" aria-hidden /> : <Lock className="size-3.5 text-muted" aria-hidden />}
                    {t.points.toLocaleString("en-GB")} pts {reached && <span className="sr-only">(unlocked)</span>}
                  </p>
                  <p className="mt-1 text-muted">{t.reward}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
