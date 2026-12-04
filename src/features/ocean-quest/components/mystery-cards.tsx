"use client";

import { Bot, FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Card } from "../domain/deck";
import { flipCardAction } from "../server/actions";
import { play } from "./sound";

const KIND_LABEL = { science: "Ocean science", safety: "Safety tip", gear: "Smart Gear", badge: "Badge hint" } as const;

function MysteryCard({ card, initiallyFlipped }: { card: Card; initiallyFlipped: boolean }) {
  const [flipped, setFlipped] = useState(initiallyFlipped);
  const reveal = async () => {
    if (flipped) return;
    setFlipped(true);
    play("flip");
    const res = await flipCardAction({ cardId: card.id });
    if (res.ok && res.data.completed.length) toast.success("Mission complete — knowledge pays! 🃏");
  };
  const red = card.suit === "♥" || card.suit === "♦";
  return (
    <li className="[perspective:1200px]">
      <button
        type="button"
        onClick={reveal}
        aria-pressed={flipped}
        aria-label={flipped ? `${KIND_LABEL[card.kind]}: ${card.title}` : `Mystery card ${card.suit} — press to reveal`}
        className="relative h-80 w-full text-left focus-visible:outline-none"
      >
        <div
          className={cn(
            "relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] motion-reduce:transition-none",
            flipped && "[transform:rotateY(180deg)]",
          )}
        >
          {/* Back */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-aqua-300/50 bg-[repeating-linear-gradient(45deg,#0b2a42_0,#0b2a42_10px,#071b2c_10px,#071b2c_20px)] [backface-visibility:hidden] group-focus-visible:ring-2">
            <span className={cn("font-display text-6xl", red ? "text-coral-400" : "text-sand-100")}>{card.suit}</span>
            <span className="text-xs tracking-[0.3em] text-aqua-300 uppercase">Ocean Pulse</span>
          </div>
          {/* Face */}
          <div className="absolute inset-0 flex flex-col gap-3 overflow-y-auto rounded-2xl border-2 border-sand-100 bg-sand-100 p-5 text-navy-900 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="flex items-center justify-between text-sm">
              <span className={cn("font-display text-2xl", red ? "text-[#B5543F]" : "text-navy-900")}>{card.suit}</span>
              <span className="rounded-full bg-navy-900 px-2 py-0.5 text-[11px] text-sand-100">{KIND_LABEL[card.kind]}</span>
            </div>
            <p className="font-display text-xl leading-tight">{card.title}</p>
            <p className="text-sm leading-relaxed">{card.body}</p>
            <p className="mt-auto text-[11px] text-navy-700">Source: {card.source}</p>
          </div>
        </div>
      </button>
    </li>
  );
}

export function MysteryCards({ cards, flipped, intro, engine }: { cards: Card[]; flipped: string[]; intro: string; engine: "ai" | "rules" }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sand-100/90">{intro}</p>
      <p className="flex items-center gap-1 text-xs text-mist">
        {engine === "ai" ? <Bot className="size-3.5" aria-hidden /> : <FileText className="size-3.5" aria-hidden />}
        {engine === "ai" ? "Hand chosen by the AI Quest Oracle from the curated deck" : "Hand chosen by rules from the curated deck"} · card contents are never generated
      </p>
      <ul className="grid gap-5 sm:grid-cols-3">
        {cards.map((c) => (
          <MysteryCard key={c.id} card={c} initiallyFlipped={flipped.includes(c.id)} />
        ))}
      </ul>
    </div>
  );
}
