"use client";

import { ArrowDown, Cog, Gift, GraduationCap, HelpCircle, Leaf, RotateCw, UsersRound, Waves, X, type LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useCallback, useRef, useState, useTransition, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { photo, type MediaSlot } from "@/config/media";
import { CATEGORY_LABEL, type MissionCategory, type MissionDef } from "@/features/gamification/domain/activity";
import { useWebGL } from "@/lib/motion/use-webgl";
import { cn } from "@/lib/utils";
import type { TableCard } from "../domain/table-cards";
import { spinWheelAction } from "../server/actions";
import { play } from "./sound";

const MissionTable3D = dynamic(() => import("./mission-table-3d"), { ssr: false });

export const CATEGORY_COLOR: Record<MissionCategory, string> = {
  environmental: "#2BB5A7",
  learning: "#1B4D72",
  community: "#CE8A2E",
  surf_knowledge: "#087E95",
  smart_gear: "#B5543F",
};
const ORDER: MissionCategory[] = ["environmental", "learning", "community", "surf_knowledge", "smart_gear"];
const LABELS = ORDER.map((c) => CATEGORY_LABEL[c].replace(" Mission", ""));
const SEG = 360 / ORDER.length;

const CATEGORY_ICON: Record<MissionCategory, LucideIcon> = {
  environmental: Leaf,
  learning: GraduationCap,
  community: UsersRound,
  surf_knowledge: Waves,
  smart_gear: Cog,
};
const CATEGORY_PHOTO: Record<MissionCategory, MediaSlot> = {
  environmental: "plastic-beach",
  learning: "turtle",
  community: "cleanup-bags",
  surf_knowledge: "surfer-wave",
  smart_gear: "lagoon",
};
const stage = photo("reef-chromis");

// Rounded so server (Node) and browser trig agree during hydration.
const r3 = (n: number) => Math.round(n * 1000) / 1000;

function arc(i: number) {
  const r = 100;
  const a0 = ((i * SEG - 90) * Math.PI) / 180;
  const a1 = (((i + 1) * SEG - 90) * Math.PI) / 180;
  return `M0 0 L${r3(r * Math.cos(a0))} ${r3(r * Math.sin(a0))} A${r} ${r} 0 0 1 ${r3(r * Math.cos(a1))} ${r3(r * Math.sin(a1))} Z`;
}

/** Flat wheel: the fallback without WebGL or with reduced motion. */
function SvgWheel({ rotation, reduce }: { rotation: number; reduce: boolean }) {
  return (
    <div className="relative mx-auto aspect-square h-full max-h-[26rem] max-w-full">
      <div className="absolute -top-1 left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-gold-300 drop-shadow" aria-hidden />
      <motion.svg
        viewBox="-108 -108 216 216"
        className="h-full w-full drop-shadow-[0_0_50px_rgba(127,211,220,0.45)]"
        animate={{ rotate: rotation }}
        transition={reduce ? { duration: 0 } : { duration: 3.2, ease: [0.12, 0.7, 0.18, 1] }}
        aria-hidden
      >
        <circle r="107" fill="#05303d" stroke="#c8a05a" strokeWidth="3" />
        {ORDER.map((c, i) => (
          <g key={c}>
            <path d={arc(i)} fill={CATEGORY_COLOR[c]} stroke="#05303d" strokeWidth="2" />
            <text transform={`rotate(${i * SEG + SEG / 2}) translate(0 -66)`} textAnchor="middle" fontSize="9" fill="#fff" fontWeight="800" style={{ textTransform: "uppercase" }}>
              {LABELS[i]}
            </text>
          </g>
        ))}
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={r3(101 * Math.cos((i * 15 * Math.PI) / 180))} cy={r3(101 * Math.sin((i * 15 * Math.PI) / 180))} r="2" fill="#f3c969" />
        ))}
      </motion.svg>
    </div>
  );
}

/* Desktop spots around the wheel (left → right); phones get a scroll row instead. */
const SPOTS = [
  { pos: "lg:left-[0%] lg:top-[59%]", tilt: { "--rz": "-7deg", "--ry": "16deg" } },
  { pos: "lg:left-[27.5%] lg:top-[17%]", tilt: { "--rz": "-3deg", "--ry": "10deg" } },
  { pos: "lg:right-[27.5%] lg:top-[17%]", tilt: { "--rz": "3deg", "--ry": "-10deg" } },
  { pos: "lg:right-[0%] lg:top-[59%]", tilt: { "--rz": "7deg", "--ry": "-16deg" } },
] as const;

function FloatingCard({ card, index, lit }: { card: TableCard; index: number; lit: boolean }) {
  const Icon = CATEGORY_ICON[card.category];
  const spot = SPOTS[index % SPOTS.length];
  return (
    <li
      className={cn("quest-float w-44 shrink-0 snap-center lg:absolute lg:w-48", spot.pos)}
      style={{ "--float-delay": `${index * -1.3}s`, "--float-time": `${4.5 + index * 0.6}s` } as CSSProperties}
    >
      <Link
        href={card.href as "/"}
        style={spot.tilt as CSSProperties}
        className={cn(
          "group block overflow-hidden border bg-water-900/70 text-white backdrop-blur-md transition-[box-shadow,border-color,transform] duration-500 lg:[transform:perspective(900px)_rotateY(var(--ry))_rotateZ(var(--rz))] lg:hover:[transform:perspective(900px)_rotateY(0deg)_rotateZ(0deg)_translateY(-6px)]",
          lit ? "border-gold-300 shadow-[0_0_44px_rgba(243,201,105,0.65)]" : "border-teal-300/60 shadow-[0_0_26px_rgba(127,211,220,0.35)] hover:shadow-[0_0_40px_rgba(127,211,220,0.6)]",
        )}
      >
        <span className="relative block h-24 overflow-hidden">
          <Image src={photo(CATEGORY_PHOTO[card.category]).file} alt="" fill sizes="200px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(5,48,61,0.85))]" aria-hidden />
          <span className="absolute top-2 right-2 grid size-8 place-items-center rounded-full border border-white/70 text-white shadow-[0_0_14px_rgba(127,211,220,0.7)]" style={{ background: CATEGORY_COLOR[card.category] }} aria-hidden>
            <Icon className="size-4" />
          </span>
          <span className="label-caps absolute bottom-2 left-3 text-[0.56rem] text-white/90">{card.state === "active" ? "Your mission" : "Suggested"}</span>
        </span>
        <span className="block p-3">
          <span className="label-caps block text-[0.56rem] text-teal-300">{CATEGORY_LABEL[card.category]}</span>
          <span className="mt-1 block font-mono text-sm leading-snug font-extrabold">{card.title}</span>
          <span className="label-caps mt-2 block text-gold-300">+{card.points} pts</span>
        </span>
      </Link>
    </li>
  );
}

const glass = "border border-white/20 bg-water-900/45 p-5 text-white shadow-[0_24px_60px_-30px_rgba(0,0,0,0.7)] backdrop-blur-md before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-[linear-gradient(90deg,transparent,#7fd3dc,transparent)]";

/**
 * The Quest arena: an underwater stage with the mission table in the middle,
 * glass panels for your progress and the Community Jackpot, and real missions
 * floating around. The odds are shown; the draw itself is made on the server.
 */
export function QuestArena({
  spinsLeft,
  cards,
  intro,
  jackpot,
  extras,
}: {
  spinsLeft: number;
  cards: TableCard[];
  intro: ReactNode;
  jackpot: ReactNode;
  /** Extra controls for the bottom bar (sounds, feeling lucky). */
  extras?: ReactNode;
}) {
  const reduce = useReducedMotion() ?? false;
  const webgl = useWebGL();
  const [rotation, setRotation] = useState(0);
  const [segment, setSegment] = useState<number | null>(null);
  const [spinId, setSpinId] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<MissionDef | null>(null);
  const [pending, startTransition] = useTransition();
  const drawn = useRef<MissionDef | null>(null);
  const hub = useRef<HTMLButtonElement>(null);

  // The 3D table reports where its hub is; the real button follows it.
  const placeHub = useCallback((x: number, y: number) => {
    const el = hub.current;
    if (!el) return;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
  }, []);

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
  const label = busy ? "Spinning…" : spinsLeft > 0 ? `Spin the wheel (${spinsLeft} left today)` : "No spins left today";

  return (
    <section aria-labelledby="quest-title" className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 overflow-hidden">
      {/* Backdrop: a real reef, tinted into our water, with light shafts and bubbles */}
      <div className="absolute inset-0" aria-hidden>
        <Image src={stage.file} alt="" fill priority sizes="100vw" className="scale-110 object-cover blur-[2px]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,110,128,0.55)_0%,rgba(8,73,90,0.72)_45%,rgba(5,48,61,0.95)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(127,211,220,0.28),transparent_70%)]" />
        {[-18, -6, 5, 16, 27].map((angle, i) => (
          <span
            key={angle}
            className="quest-ray absolute -top-[20%] h-[95%] w-[9%] origin-top bg-[linear-gradient(180deg,rgba(223,234,241,0.55),transparent_80%)] blur-xl"
            style={{ left: `${18 + i * 15}%`, "--ray-angle": `${angle}deg`, animationDelay: `${i * -1.7}s` } as CSSProperties}
          />
        ))}
        {Array.from({ length: 22 }, (_, i) => (
          <span
            key={i}
            className="quest-bubble absolute bottom-0 rounded-full border border-white/60 bg-white/10"
            style={
              {
                left: `${(i * 37) % 100}%`,
                width: `${4 + ((i * 7) % 10)}px`,
                height: `${4 + ((i * 7) % 10)}px`,
                "--bubble-time": `${9 + ((i * 5) % 9)}s`,
                "--bubble-delay": `${(i * -1.9) % 12}s`,
                "--bubble-drift": `${((i % 5) - 2) * 14}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 pt-8 pb-8 sm:px-6 lg:block lg:h-[max(46rem,calc(100svh-6.5rem))] lg:pt-0 lg:pb-0">
        <div className={cn("relative lg:absolute lg:top-8 lg:left-6 lg:z-20 lg:w-[20rem]", glass)}>{intro}</div>
        <div className={cn("relative lg:absolute lg:top-8 lg:right-6 lg:z-20 lg:w-[20rem]", glass)}>{jackpot}</div>

        {/* The mission table */}
        <div className="relative h-[24rem] sm:h-[28rem] lg:absolute lg:inset-x-0 lg:top-[9%] lg:bottom-[7%] lg:h-auto">
          <div role="img" aria-label="Mission Wheel with five mission categories" className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(180deg,transparent_0%,#000_22%)]">
            {webgl ? (
              <MissionTable3D labels={LABELS} segment={segment} spinId={spinId} onSettled={reveal} onHubMove={placeHub} />
            ) : (
              <div className="flex h-full items-center justify-center py-4">
                <SvgWheel rotation={rotation} reduce={reduce} />
              </div>
            )}
          </div>
          <button
            ref={hub}
            type="button"
            onClick={spin}
            disabled={busy || spinsLeft <= 0}
            aria-label={label}
            className={cn(
              "absolute z-20 grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-teal-300 bg-[radial-gradient(circle_at_50%_30%,#0e6f80,#05303d_75%)] text-white shadow-[0_0_34px_rgba(127,211,220,0.75),inset_0_0_18px_rgba(127,211,220,0.45)] transition-[transform,box-shadow] duration-300 hover:scale-105 hover:shadow-[0_0_50px_rgba(127,211,220,0.95),inset_0_0_18px_rgba(127,211,220,0.6)] focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100 sm:size-28",
              webgl ? "top-[62%] left-1/2" : "top-1/2 left-1/2",
            )}
          >
            <RotateCw className={cn("size-5 text-teal-300", busy && "animate-spin")} aria-hidden />
            <span className="chapter-word text-xl" aria-hidden>
              {busy ? "…" : spinsLeft > 0 ? "Spin" : "Done"}
            </span>
          </button>
        </div>

        {/* Floating missions */}
        {cards.length > 0 && (
          <ul aria-label="Missions on the table" className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pt-2 pb-4 lg:pointer-events-none lg:absolute lg:inset-0 lg:z-20 lg:m-0 lg:block lg:overflow-visible lg:p-0 [&>li]:lg:pointer-events-auto">
            {cards.map((c, i) => (
              <FloatingCard key={c.code} card={c} index={i} lit={result?.category === c.category} />
            ))}
          </ul>
        )}

        {/* Result + spins left */}
        <div className="relative z-30 flex flex-col items-center gap-3 lg:absolute lg:inset-x-0 lg:bottom-6">
          <div aria-live="polite" className="w-full max-w-md">
            {result && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="border border-gold-300 bg-water-900/80 p-4 text-center text-white shadow-[0_0_60px_rgba(243,201,105,0.45)] backdrop-blur-md"
              >
                <p className="label-caps text-gold-300">Jackpot! New mission</p>
                <p className="mt-1 font-mono text-lg font-extrabold">{result.title}</p>
                <p className="mt-1 text-sm text-white/85">{result.description}</p>
                <Button asChild size="sm" className="mt-3 bg-gold-300 text-ink hover:bg-white">
                  <Link href={result.href}>Go · +{result.points} pts</Link>
                </Button>
              </motion.div>
            )}
          </div>
          <p className="label-caps flex items-center gap-2 border border-white/25 bg-water-900/60 px-4 py-2 text-white backdrop-blur-md">
            <Gift className="size-4 text-gold-300" aria-hidden />
            {spinsLeft > 0 ? `${spinsLeft} spin${spinsLeft > 1 ? "s" : ""} left today` : "Come back tomorrow for a new spin"}
          </p>
          <p className="text-center text-xs text-white/75 lg:sr-only">Free to play. Nothing to bet, nothing to lose — every spin lands on a mission.</p>
        </div>

        {/* Bottom corners */}
        <div className="relative z-30 flex items-center justify-between gap-4 lg:absolute lg:inset-x-6 lg:bottom-6 lg:pointer-events-none [&>*]:lg:pointer-events-auto">
          <a href="#quest-deeper" className="label-caps flex items-center gap-2 border border-white/25 bg-water-900/50 px-4 py-2.5 text-white backdrop-blur-md hover:bg-white hover:text-ink">
            Dive deeper <ArrowDown className="size-4" aria-hidden />
          </a>
          <div className="on-dark flex flex-wrap items-center justify-end gap-2">
            {extras}
            <HowItWorks />
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="label-caps flex items-center gap-2 border border-white/25 bg-water-900/50 px-4 py-2.5 text-white backdrop-blur-md hover:bg-white hover:text-ink">
        <HelpCircle className="size-4" aria-hidden /> How it works
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-water-900/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(34rem,92vw)] -translate-x-1/2 -translate-y-1/2 bg-white p-7 text-ink shadow-lift">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="chapter-word text-4xl">How it works</Dialog.Title>
            <Dialog.Close className="p-2 hover:bg-paper" aria-label="Close">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-2 text-sm text-ink-soft">A casino-inspired game with no money and no bets: every draw is a way to learn or act for the ocean.</Dialog.Description>
          <ol className="mt-5 flex flex-col gap-4 text-sm">
            {[
              ["Spin the wheel", "A few free spins a day. Your odds are shown and favour the areas you explored least; the draw is made on the server."],
              ["Do the mission for real", "Missions complete automatically when you really do the action — confirmations by others count, ticking a box does not."],
              ["Flip three Mystery Cards", "Each day you get a hand of curated, sourced cards: ocean science, safety and gear knowledge."],
              ["Fill the Community Jackpot", "Validated points from everyone unlock shared features. No points are ever lost."],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-4 border-t border-line pt-4">
                <span className="chapter-word w-8 text-3xl text-teal-500">{i + 1}</span>
                <span>
                  <span className="block font-mono font-extrabold">{title}</span>
                  <span className="mt-1 block text-ink-soft">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
