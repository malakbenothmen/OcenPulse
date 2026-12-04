"use client";

import { Dices } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABEL, type MissionCategory, type MissionDef } from "@/features/gamification/domain/activity";
import { useWebGL } from "@/lib/motion/use-webgl";
import { spinWheelAction } from "../server/actions";
import { play } from "./sound";

const MissionTable3D = dynamic(() => import("./mission-table-3d"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse rounded-sm bg-[#05303d]" />,
});

const COLORS: Record<MissionCategory, string> = {
  environmental: "#2BB5A7",
  learning: "#1B4D72",
  community: "#CE8A2E",
  surf_knowledge: "#087E95",
  smart_gear: "#B5543F",
};
const ORDER: MissionCategory[] = ["environmental", "learning", "community", "surf_knowledge", "smart_gear"];
const LABELS = ORDER.map((c) => CATEGORY_LABEL[c].replace(" Mission", ""));
const SEG = 360 / ORDER.length;

// Rounded so server (Node) and browser trig agree during hydration.
const r3 = (n: number) => Math.round(n * 1000) / 1000;

function arc(i: number) {
  const r = 100;
  const a0 = ((i * SEG - 90) * Math.PI) / 180;
  const a1 = (((i + 1) * SEG - 90) * Math.PI) / 180;
  return `M0 0 L${r3(r * Math.cos(a0))} ${r3(r * Math.sin(a0))} A${r} ${r} 0 0 1 ${r3(r * Math.cos(a1))} ${r3(r * Math.sin(a1))} Z`;
}

/** Flat SVG wheel: the fallback without WebGL or with reduced motion. */
function SvgWheel({ rotation, reduce }: { rotation: number; reduce: boolean }) {
  return (
    <div className="relative size-72 sm:size-80">
      <div className="absolute -top-2 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-sand-100 drop-shadow" aria-hidden />
      <motion.svg
        viewBox="-104 -104 208 208"
        className="h-full w-full drop-shadow-[0_0_40px_rgba(77,224,208,0.25)]"
        animate={{ rotate: rotation }}
        transition={reduce ? { duration: 0 } : { duration: 3.2, ease: [0.12, 0.7, 0.18, 1] }}
        aria-hidden
      >
        <circle r="103" fill="#04111c" stroke="#F1E8D5" strokeWidth="2" />
        {ORDER.map((c, i) => (
          <g key={c}>
            <path d={arc(i)} fill={COLORS[c]} stroke="#04111c" strokeWidth="2" />
            <text transform={`rotate(${i * SEG + SEG / 2}) translate(0 -62)`} textAnchor="middle" fontSize="9" fill="#F1E8D5" fontWeight="600">
              {LABELS[i]}
            </text>
          </g>
        ))}
        {Array.from({ length: 20 }, (_, i) => (
          <circle key={i} cx={r3(98 * Math.cos((i * 18 * Math.PI) / 180))} cy={r3(98 * Math.sin((i * 18 * Math.PI) / 180))} r="2" fill="#FFD36E" />
        ))}
      </motion.svg>
      <div className="pointer-events-none absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-dashed border-teal-600 bg-white text-xs font-bold tracking-widest text-teal-600" aria-hidden>
        SPIN
      </div>
    </div>
  );
}

/**
 * Mission table: a 3D underwater roulette (or the SVG wheel as fallback). The
 * odds are personalised and shown; the draw itself is made on the server.
 */
export function MissionWheel({ odds, spinsLeft }: { odds: Array<{ category: MissionCategory; probability: number }>; spinsLeft: number }) {
  const reduce = useReducedMotion() ?? false;
  const webgl = useWebGL();
  const [rotation, setRotation] = useState(0);
  const [segment, setSegment] = useState<number | null>(null);
  const [spinId, setSpinId] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<MissionDef | null>(null);
  const [pending, startTransition] = useTransition();
  const drawn = useRef<MissionDef | null>(null);

  const reveal = useCallback(() => {
    setResult(drawn.current);
    setSpinning(false);
    play("win");
  }, []);

  const spin = () =>
    startTransition(async () => {
      setResult(null);
      play("tick");
      const res = await spinWheelAction({});
      if (!res.ok) return void toast.error(res.error);
      drawn.current = res.data.mission;
      setSpinning(true);
      if (webgl) {
        // The 3D table calls `reveal` once the drawn segment is under the pointer.
        setSegment(res.data.segment);
        setSpinId((n) => n + 1);
      } else {
        const target = 360 - (res.data.segment * SEG + SEG / 2);
        setRotation((r) => r - (r % 360) + 360 * 5 + target);
        setTimeout(reveal, reduce ? 0 : 3200);
      }
    });

  const busy = pending || spinning;

  return (
    <div className="flex flex-col items-center gap-5">
      <div role="img" aria-label="Mission Wheel with five mission categories" className={webgl ? "relative h-80 w-full sm:h-96" : "flex w-full justify-center"}>
        {webgl ? (
          <>
            <MissionTable3D labels={LABELS} segment={segment} spinId={spinId} onSettled={reveal} />
            <div className="pointer-events-none absolute inset-0 rounded-sm shadow-[inset_0_0_80px_30px_#05303d]" aria-hidden />
          </>
        ) : (
          <SvgWheel rotation={rotation} reduce={reduce} />
        )}
      </div>

      <Button size="lg" onClick={spin} disabled={busy || spinsLeft <= 0} className="h-14 bg-gold-300 px-8 text-ink hover:bg-ink hover:text-white">
        <Dices /> {busy ? "Spinning…" : spinsLeft > 0 ? `Spin the wheel (${spinsLeft} left today)` : "No spins left today"}
      </Button>
      <p className="text-center text-xs text-muted">Free to play. Nothing to bet, nothing to lose — every spin lands on a mission.</p>

      <div aria-live="polite" className="w-full">
        {result && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-sm border border-gold-600/40 bg-gold-300/20 p-4 text-center shadow-[0_0_60px_rgba(243,201,105,0.15)]"
          >
            <p className="font-mono text-[11px] font-semibold tracking-[0.3em] text-gold-600 uppercase">Jackpot! New mission</p>
            <p className="mt-1 font-display text-xl">{result.title}</p>
            <p className="mt-1 text-sm text-muted">{result.description}</p>
            <Button asChild size="sm" className="mt-3">
              <Link href={result.href}>Go · +{result.points} pts</Link>
            </Button>
          </motion.div>
        )}
      </div>

      <table className="w-full text-sm">
        <caption className="mb-2 text-left text-xs text-muted">Your odds (personalised: areas you explored least weigh more)</caption>
        <tbody>
          {odds.map((o) => (
            <tr key={o.category} className="border-t border-line">
              <th scope="row" className="py-1.5 text-left font-normal">
                <span className="mr-2 inline-block size-2.5 rounded-sm align-middle" style={{ background: COLORS[o.category] }} aria-hidden />
                {CATEGORY_LABEL[o.category]}
              </th>
              <td className="py-1.5 text-right tabular-nums">
                <span className="mr-3 inline-block h-1.5 w-20 overflow-hidden rounded-full bg-paper align-middle" aria-hidden>
                  <span className="block h-full rounded-full" style={{ width: `${o.probability * 100}%`, background: COLORS[o.category] }} />
                </span>
                {(o.probability * 100).toFixed(0)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
