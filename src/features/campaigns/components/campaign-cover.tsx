import { cn } from "@/lib/utils";

export const COVER_PRESETS = {
  waves: { label: "Open swell", bg: "from-ocean-500 via-navy-700 to-navy-950", wave: "#4DE0D0" },
  sunrise: { label: "Dawn patrol", bg: "from-coral-400 via-ocean-500 to-navy-900", wave: "#FFD36E" },
  reef: { label: "Reef", bg: "from-aqua-300/80 via-ocean-500 to-navy-900", wave: "#F1E8D5" },
  dunes: { label: "Dunes", bg: "from-sand-200 via-sand-300 to-ocean-500", wave: "#071B2C" },
  night: { label: "Night tide", bg: "from-navy-600 via-navy-900 to-navy-950", wave: "#8BEEE3" },
} as const;

export type CoverPreset = keyof typeof COVER_PRESETS;

function presetOf(cover: string): CoverPreset | null {
  const key = cover.startsWith("preset:") ? cover.slice(7) : null;
  return key && key in COVER_PRESETS ? (key as CoverPreset) : null;
}

/** Immersive cover: an uploaded photo, or a generated wave artwork (no external assets). */
export function CampaignCover({ cover, className, alt = "" }: { cover: string; className?: string; alt?: string }) {
  const preset = presetOf(cover);
  if (!preset) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- user upload served by our own route
      <img src={cover} alt={alt} loading="lazy" className={cn("h-full w-full object-cover", className)} />
    );
  }
  const p = COVER_PRESETS[preset];
  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-gradient-to-br", p.bg, className)} role={alt ? "img" : undefined} aria-label={alt || undefined}>
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-2/3 w-full" aria-hidden>
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M0 ${110 + i * 28} C 60 ${85 + i * 28}, 120 ${135 + i * 28}, 200 ${108 + i * 28} S 340 ${82 + i * 28}, 400 ${110 + i * 28} V200 H0 Z`}
            fill={p.wave}
            opacity={0.16 + i * 0.12}
          />
        ))}
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.25),transparent_45%)]" aria-hidden />
    </div>
  );
}
