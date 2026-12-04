"use client";

import { Dices } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABEL, type MissionCategory, type MissionDef } from "@/features/gamification/domain/activity";
import { spinWheelAction } from "../server/actions";
import { play } from "./sound";

const COLORS: Record<MissionCategory, string> = {
  environmental: "#2BB5A7",
  learning: "#1B4D72",
  community: "#CE8A2E",
  surf_knowledge: "#087E95",
  smart_gear: "#B5543F",
};
const ORDER: MissionCategory[] = ["environmental", "learning", "community", "surf_knowledge", "smart_gear"];
const SEG = 360 / ORDER.length;

function arc(i: number) {
  const r = 100;
  const a0 = ((i * SEG - 90) * Math.PI) / 180;
  const a1 = (((i + 1) * SEG - 90) * Math.PI) / 180;
  return `M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 0 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`;
}

/** Roulette-style wheel whose odds are personalised and shown; the draw is made on the server. */
export function MissionWheel({ odds, spinsLeft }: { odds: Array<{ category: MissionCategory; probability: number }>; spinsLeft: number }) {
  const reduce = useReducedMotion();
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<MissionDef | null>(null);
  const [pending, startTransition] = useTransition();

  const spin = () =>
    startTransition(async () => {
      setResult(null);
      play("tick");
      const res = await spinWheelAction({});
      if (!res.ok) return void toast.error(res.error);
      const target = 360 - (res.data.segment * SEG + SEG / 2);
      setRotation((r) => r - (r % 360) + 360 * 5 + target);
      setTimeout(() => {
        setResult(res.data.mission);
        play("win");
      }, reduce ? 0 : 3200);
    });

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative size-72 sm:size-80">
        <div className="absolute -top-2 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-sand-100 drop-shadow" aria-hidden />
        <motion.svg
          viewBox="-104 -104 208 208"
          className="h-full w-full drop-shadow-[0_0_40px_rgba(77,224,208,0.25)]"
          animate={{ rotate: rotation }}
          transition={reduce ? { duration: 0 } : { duration: 3.2, ease: [0.12, 0.7, 0.18, 1] }}
          role="img"
          aria-label="Mission Wheel with five mission categories"
        >
          <circle r="103" fill="#04111c" stroke="#F1E8D5" strokeWidth="2" />
          {ORDER.map((c, i) => (
            <g key={c}>
              <path d={arc(i)} fill={COLORS[c]} stroke="#04111c" strokeWidth="2" />
              <text
                transform={`rotate(${i * SEG + SEG / 2}) translate(0 -62) rotate(0)`}
                textAnchor="middle"
                fontSize="9"
                fill="#F1E8D5"
                fontWeight="600"
              >
                {CATEGORY_LABEL[c].replace(" Mission", "")}
              </text>
            </g>
          ))}
          {Array.from({ length: 20 }, (_, i) => (
            <circle key={i} cx={98 * Math.cos((i * 18 * Math.PI) / 180)} cy={98 * Math.sin((i * 18 * Math.PI) / 180)} r="2" fill="#FFD36E" />
          ))}
        </motion.svg>
        {/* Static hub: stays upright while the wheel turns */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-dashed border-aqua-300 bg-navy-900 text-xs font-bold tracking-widest text-aqua-300" aria-hidden>
          SPIN
        </div>
      </div>

      <Button size="lg" onClick={spin} disabled={pending || spinsLeft <= 0}>
        <Dices /> {pending ? "Spinning…" : spinsLeft > 0 ? `Spin the wheel (${spinsLeft} left today)` : "No spins left today"}
      </Button>
      <p className="text-center text-xs text-mist">Free to play. Nothing to bet, nothing to lose — every spin lands on a mission.</p>

      <div aria-live="polite" className="w-full">
        {result && (
          <div className="rounded-2xl border border-sun-300/50 bg-sun-300/10 p-4 text-center">
            <p className="text-xs font-semibold tracking-widest text-sun-300 uppercase">Jackpot! New mission</p>
            <p className="mt-1 font-display text-xl">{result.title}</p>
            <p className="mt-1 text-sm text-mist">{result.description}</p>
            <Button asChild size="sm" className="mt-3">
              <Link href={result.href}>Go · +{result.points} pts</Link>
            </Button>
          </div>
        )}
      </div>

      <table className="w-full text-sm">
        <caption className="mb-2 text-left text-xs text-mist">Your odds (personalised: areas you explored least weigh more)</caption>
        <tbody>
          {odds.map((o) => (
            <tr key={o.category} className="border-t border-white/8">
              <th scope="row" className="py-1.5 text-left font-normal">
                <span className="mr-2 inline-block size-2.5 rounded-sm align-middle" style={{ background: COLORS[o.category] }} aria-hidden />
                {CATEGORY_LABEL[o.category]}
              </th>
              <td className="py-1.5 text-right tabular-nums">{(o.probability * 100).toFixed(0)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
