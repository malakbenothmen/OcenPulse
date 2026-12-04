"use client";

import { Award, Bot, FileText, FlaskConical, LifeBuoy, Package, type LucideIcon } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Card } from "../domain/deck";
import { flipCardAction } from "../server/actions";
import { play } from "./sound";

// Band text keeps ≥ 4.5:1 against the lightest stop of its gradient.
const KIND: Record<Card["kind"], { label: string; icon: LucideIcon; band: string; fg: string; ink: string }> = {
  science: { label: "Ocean science", icon: FlaskConical, band: "linear-gradient(135deg,#087e95,#05324a)", fg: "#fbf7ef", ink: "#065a6b" },
  safety: { label: "Safety tip", icon: LifeBuoy, band: "linear-gradient(135deg,#a3452f,#6e2516)", fg: "#fbf7ef", ink: "#8f3b27" },
  gear: { label: "Smart Gear", icon: Package, band: "linear-gradient(135deg,#1b4d72,#0b2a42)", fg: "#fbf7ef", ink: "#1b4d72" },
  badge: { label: "Badge hint", icon: Award, band: "linear-gradient(135deg,#f3c969,#ce8a2e)", fg: "#071b2c", ink: "#7a4f12" },
};

function MysteryCard({ card, initiallyFlipped }: { card: Card; initiallyFlipped: boolean }) {
  const [flipped, setFlipped] = useState(initiallyFlipped);
  const tilt = useRef<HTMLDivElement>(null);
  const kind = KIND[card.kind];
  const Icon = kind.icon;
  const red = card.suit === "♥" || card.suit === "♦";

  const reveal = async () => {
    if (flipped) return;
    setFlipped(true);
    play("flip");
    const res = await flipCardAction({ cardId: card.id });
    if (res.ok && res.data.completed.length) toast.success("Mission complete — knowledge pays! 🃏");
  };

  // Tilt toward the pointer and move the light with it (mouse/pen only).
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = tilt.current;
    if (!el || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = tilt.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <li className="[perspective:1200px]">
      <button
        type="button"
        onClick={reveal}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        aria-pressed={flipped}
        aria-label={flipped ? `${kind.label}: ${card.title}` : `Mystery card ${card.suit} — press to reveal`}
        className="group relative h-96 w-full rounded-2xl text-left focus-visible:outline-none"
      >
        <div
          ref={tilt}
          className="relative h-full w-full transition-transform duration-300 ease-out [transform-style:preserve-3d] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] motion-reduce:[transform:none] group-hover:duration-100"
        >
          <div
            className={cn(
              "relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none",
              flipped && "[transform:rotateY(180deg)]",
            )}
          >
            {/* Back: holographic abyss card */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl border border-gold-300/40 bg-[radial-gradient(120%_80%_at_50%_0%,#0b3f5c_0%,#041420_70%)] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] [backface-visibility:hidden] group-focus-visible:ring-4 group-focus-visible:ring-gold-300">
              <svg viewBox="0 0 200 300" className="absolute inset-0 size-full opacity-40" aria-hidden>
                <rect x="10" y="10" width="180" height="280" rx="12" fill="none" stroke="#f3c969" strokeWidth="1" />
                <circle cx="100" cy="150" r="62" fill="none" stroke="#4de0d0" strokeWidth="0.8" />
                <circle cx="100" cy="150" r="74" fill="none" stroke="#f3c969" strokeWidth="0.6" strokeDasharray="2 5" />
                {Array.from({ length: 6 }, (_, i) => (
                  <path key={i} d={`M20 ${48 + i * 42} q20 -10 40 0 t40 0 t40 0 t40 0`} fill="none" stroke="#4de0d0" strokeOpacity="0.35" strokeWidth="0.8" />
                ))}
              </svg>
              <div className="relative flex h-full flex-col items-center justify-center gap-3">
                <span className={cn("font-display text-7xl drop-shadow-[0_0_18px_rgba(243,201,105,0.5)]", red ? "text-coral-400" : "text-gold-300")}>{card.suit}</span>
                <span className="font-mono text-[10px] tracking-[0.4em] text-aqua-200 uppercase">Ocean Pulse</span>
                <span className="mt-6 font-mono text-[10px] tracking-[0.3em] text-ivory/60 uppercase">Tap to reveal</span>
              </div>
              <div className="pointer-events-none absolute inset-0 opacity-0 mix-blend-color-dodge transition-opacity duration-300 [background:radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgba(77,224,208,0.55),rgba(243,201,105,0.25)_25%,transparent_55%)] group-hover:opacity-100" aria-hidden />
            </div>

            {/* Face: one design per card kind */}
            <div className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl bg-ivory text-navy-900 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <div className="relative flex h-24 shrink-0 items-end justify-between p-4" style={{ background: kind.band, color: kind.fg }}>
                <Icon className="absolute top-3 right-3 size-16 opacity-20" aria-hidden />
                <span className="font-mono text-[10px] tracking-[0.3em] uppercase">{kind.label}</span>
                <span className="font-display text-3xl leading-none">{card.suit}</span>
              </div>
              <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-5" data-lenis-prevent>
                <p className="font-display text-xl leading-tight" style={{ color: kind.ink }}>
                  {card.title}
                </p>
                <p className="text-sm leading-relaxed">{card.body}</p>
                <p className="mt-auto pt-2 font-mono text-[10px] text-navy-700">Source: {card.source}</p>
              </div>
              <div className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 [background:radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.9),transparent_50%)] group-hover:opacity-100" aria-hidden />
            </div>
          </div>
        </div>
      </button>
    </li>
  );
}

export function MysteryCards({ cards, flipped, intro, engine }: { cards: Card[]; flipped: string[]; intro: string; engine: "ai" | "rules" }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-2xl text-sand-100/90">{intro}</p>
      <p className="flex items-center gap-1 text-xs text-mist">
        {engine === "ai" ? <Bot className="size-3.5" aria-hidden /> : <FileText className="size-3.5" aria-hidden />}
        {engine === "ai" ? "Hand chosen by the AI Quest Oracle from the curated deck" : "Hand chosen by rules from the curated deck"} · card contents are never generated
      </p>
      <ul className="grid gap-6 sm:grid-cols-3">
        {cards.map((c) => (
          <MysteryCard key={c.id} card={c} initiallyFlipped={flipped.includes(c.id)} />
        ))}
      </ul>
    </div>
  );
}
