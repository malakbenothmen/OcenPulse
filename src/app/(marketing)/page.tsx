import { ArrowRight, Dices } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CountUp, Rise, ScrollChoreography, Words } from "@/components/shared/motion/scroll-choreography";
import { Skeleton } from "@/components/ui/display";
import { credit, photo, type MediaSlot } from "@/config/media";
import { CAMPAIGN_TYPE_META } from "@/features/campaigns/domain/types";
import { listCampaigns } from "@/features/campaigns/server/queries";
import { getImpactSplit, getTotals } from "@/features/dashboard/server/queries";
import { communityValidatedPoints, weeklyGroupLeaderboard } from "@/features/gamification/server/queries";
import { listGroups } from "@/features/groups/server/queries";
import { ImmersiveHero, INTRO_DECISION_SCRIPT } from "@/features/landing/components/immersive-hero";
import { TeamEmblem } from "@/features/landing/components/team-emblem";
import { listProducts } from "@/features/smart-gear/server/catalog";
import { getDb } from "@/lib/db/client";
import { formatDate } from "@/lib/utils";

function ChapterLabel({ n, label, tone = "light" }: { n: number; label: string; tone?: "light" | "dark" }) {
  return (
    <p className={`font-mono text-[11px] tracking-[0.35em] uppercase ${tone === "light" ? "text-aqua-200" : "text-ocean-600"}`}>
      {String(n).padStart(2, "0")} / 06 — {label}
    </p>
  );
}

export default function LandingPage() {
  return (
    <>
      {/* Decides before paint whether the cinematic intro plays (no flash). */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_DECISION_SCRIPT }} />
      <ImmersiveHero />
      <ScrollChoreography />

      {/* 02 — DIVE: pinned dive below the surface */}
      <section id="chapter-dive" data-pin-dive aria-labelledby="dive-title" className="relative h-[100svh] overflow-hidden text-ivory">
        <Image data-dive-photo src={photo("reef-chromis").file} alt="Reef fish over staghorn coral" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,111,120,0.55),rgba(4,17,28,0.8))]" aria-hidden />
        <div data-waterline className="absolute inset-0 -translate-y-[45%] bg-[linear-gradient(180deg,#bfe9f1_0%,#fbf7ef_92%)] motion-reduce:hidden" aria-hidden>
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute -bottom-px h-24 w-full">
            <path d="M0 60 C 240 10, 480 110, 720 60 S 1200 10, 1440 60 V120 H0 Z" fill="#0b6f78" opacity="0.35" />
          </svg>
        </div>
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-16 sm:px-6">
          <ChapterLabel n={2} label="Dive in" />
          <p id="dive-title" className="mt-6 max-w-4xl font-display text-4xl leading-tight sm:text-6xl">
            <Words text="Surfers are in the water all year. Bathing water is watched only in summer. Your sessions can change that." />
          </p>
          <p className="chapter-word mt-8 text-[22vw] text-ivory/10 sm:text-[16rem]" aria-hidden>
            Dive
          </p>
          <p className="absolute right-4 bottom-4 font-mono text-[10px] text-ivory/60 sm:right-6">{credit("reef-chromis")}</p>
        </div>
      </section>

      {/* PULSE — live figures on warm sand */}
      <section id="pulse" aria-label="Live community figures" className="env-sand grain py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Suspense fallback={<Skeleton className="h-40 bg-navy-900/10" />}>
            <LiveStats />
          </Suspense>
        </div>
      </section>

      {/* 03 — ACT: campaigns as a story */}
      <section aria-labelledby="act-title" className="env-surface overflow-hidden pt-24 pb-10">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:items-end">
          <div data-reveal="lines">
            <ChapterLabel n={3} label="Act together" tone="dark" />
            <h2 id="act-title" className="mt-4 chapter-word text-[18vw] text-navy-900 sm:text-[9rem]">
              <span className="mask-line">
                <span>One beach.</span>
              </span>
              <span className="mask-line">
                <span className="text-coral-500">One mission.</span>
              </span>
            </h2>
            <p className="mt-6 max-w-lg text-lg text-navy-800/80">
              Groups turn an idea into a cleanup, an awareness day or a community surf day — with a safety framework, and results verified by a
              second organizer.
            </p>
            <Link href="/campaigns" className="mt-8 inline-flex items-center gap-2 font-mono text-xs tracking-[0.25em] text-ocean-600 uppercase hover:text-navy-900">
              All campaigns <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <Suspense fallback={<Skeleton className="h-80 bg-navy-900/10" />}>
            <CampaignStory />
          </Suspense>
        </div>
        <figure data-grow className="relative mx-auto mt-20 h-[70svh] w-full overflow-hidden">
          <Image src={photo("cleanup-volunteers").file} alt="Volunteers with the bags of litter they collected on a beach" fill sizes="100vw" className="object-cover" />
          <figcaption className="absolute right-4 bottom-3 font-mono text-[10px] text-ivory/80">{credit("cleanup-volunteers")}</figcaption>
        </figure>
        <PhotoStrips />
      </section>

      {/* 04 — COMPETE: challenges arena on the reef */}
      <section aria-labelledby="compete-title" className="env-reef relative overflow-hidden py-28">
        <div data-depth="0.35" className="pointer-events-none absolute -right-20 top-10 chapter-word text-[30vw] text-ivory/5" aria-hidden>
          Reef
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div data-reveal="lines">
            <ChapterLabel n={4} label="Compete for good" />
            <h2 id="compete-title" className="mt-4 chapter-word text-[17vw] sm:text-[8.5rem]">
              <span className="mask-line">
                <span>Groups</span>
              </span>
              <span className="mask-line">
                <span className="text-reef-300">challenge</span>
              </span>
              <span className="mask-line">
                <span>groups.</span>
              </span>
            </h2>
            <p className="mt-6 max-w-md text-ivory/80">Beach Guardians, Ocean Explorer, Community Impact… scored only on verified actions — cooperation wins.</p>
            <Link href="/challenges" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ivory px-6 font-medium text-navy-900 hover:bg-aqua-200">
              Enter the arena <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <Suspense fallback={<Skeleton className="h-80 bg-white/10" />}>
            <Arena />
          </Suspense>
        </div>
      </section>

      {/* 05 — PLAY: Ocean Quest teaser in the abyss */}
      <section aria-labelledby="play-title" className="env-abyss relative overflow-hidden py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden>
            <div className="absolute inset-0 rounded-full bg-[conic-gradient(#1f9f7c_0_72deg,#1b4d72_72deg_144deg,#ce8a2e_144deg_216deg,#087e95_216deg_288deg,#f2603f_288deg_360deg)] shadow-[0_0_120px_rgba(77,224,208,0.35)] motion-safe:animate-[spin_40s_linear_infinite]" />
            <div className="absolute inset-[38%] rounded-full border-4 border-dashed border-aqua-300 bg-abyss" />
            <div className="absolute inset-[-6%] rounded-full border border-gold-300/40" />
          </div>
          <div data-reveal="lines">
            <ChapterLabel n={5} label="Play, no stakes" />
            <h2 id="play-title" className="mt-4 chapter-word text-[17vw] sm:text-[8.5rem]">
              <span className="mask-line">
                <span>Ocean</span>
              </span>
              <span className="mask-line">
                <span className="text-gold-300">Quest.</span>
              </span>
            </h2>
            <p className="mt-6 max-w-md text-sand-100/80">
              An underwater arcade: spin the Mission Wheel, flip Mystery Cards, fill the Community Jackpot. No money, no bets — every draw is an
              action for the ocean.
            </p>
            <Link href="/quest" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full border border-gold-300/60 px-6 font-medium text-gold-300 hover:bg-gold-300/10">
              <Dices className="size-4" aria-hidden /> Enter the arcade
            </Link>
          </div>
        </div>
      </section>

      {/* 06 — GEAR: bright product studio */}
      <section aria-labelledby="gear-title" className="env-sand grain overflow-hidden py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div data-reveal="lines">
            <ChapterLabel n={6} label="Smart Gear" tone="dark" />
            <h2 id="gear-title" className="mt-4 chapter-word text-[17vw] text-navy-900 sm:text-[8.5rem]">
              <span className="mask-line">
                <span>Gear that</span>
              </span>
              <span className="mask-line">
                <span className="text-ocean-600">speaks your level.</span>
              </span>
            </h2>
            <p className="mt-6 max-w-md text-navy-800/80">A simple sock stays simple. A gravel bike gets technical. Beginner, Intermediate or Expert — every fact from Decathlon data.</p>
            <Link href="/gear" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-navy-900 px-6 font-medium text-ivory hover:bg-ocean-600">
              Open the showroom <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <GearStudio />
        </div>
      </section>

      {/* SURFACE — back to the beach */}
      <section aria-labelledby="final-title" className="relative flex min-h-[90svh] items-end overflow-hidden text-ivory">
        <Image src={photo("sunset-surfers").file} alt="Surfers walking on the beach at sunset" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,27,44,0.1),rgba(7,27,44,0.85))]" aria-hidden />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6" data-reveal="lines">
          <h2 id="final-title" className="chapter-word text-[19vw] sm:text-[10rem]">
            <span className="mask-line">
              <span>Become</span>
            </span>
            <span className="mask-line">
              <span className="text-aqua-300">the change.</span>
            </span>
          </h2>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/sign-up" className="inline-flex h-14 items-center gap-2 rounded-full bg-aqua-300 px-8 font-medium text-navy-900 hover:bg-ivory">
              Join the Swell <ArrowRight className="size-5" aria-hidden />
            </Link>
            <Link href="/surf/new" className="inline-flex h-14 items-center rounded-full border border-ivory/50 px-8 font-medium hover:bg-ivory/10">
              Log a session
            </Link>
          </div>
          <p className="mt-10 text-xs text-ivory/70">
            Community observations are visual reports, not scientific water-quality analyses. {credit("sunset-surfers")}
          </p>
        </div>
      </section>
    </>
  );
}

async function LiveStats() {
  const db = await getDb();
  const [t, split, jackpot] = await Promise.all([getTotals(db), getImpactSplit(db), communityValidatedPoints(db)]);
  const verifiedBags = split.find((s) => s.status === "verified")?.bags ?? 0;
  const stats = [
    { value: t.sessions, label: "surf sessions logged" },
    { value: t.observations, label: "coastal observations" },
    { value: verifiedBags, label: "bags of litter (verified)" },
    { value: jackpot, label: "points in the Community Jackpot" },
  ];
  return (
    <div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col border-t-2 border-navy-900 pt-4">
            <dt className="mt-2 font-mono text-[11px] tracking-[0.2em] text-navy-800/70 uppercase">{s.label}</dt>
            <dd className="order-first chapter-word text-7xl text-navy-900 tabular-nums sm:text-8xl">
              <CountUp value={s.value} />
            </dd>
          </div>
        ))}
      </dl>
      {t.demoRows > 0 && <p className="mt-6 text-xs text-navy-800/60">Live figures from this instance, including fictional demo data.</p>}
    </div>
  );
}

const TYPE_PHOTO: Record<string, MediaSlot> = {
  beach_cleanup: "cleanup-bags",
  community_surf_day: "surfer-wave",
  waste_reduction: "plastic-coral",
  awareness: "plastic-beach",
  educational: "turtle",
};

async function CampaignStory() {
  const rows = await listCampaigns(await getDb(), { when: "upcoming", limit: 2 });
  if (rows.length === 0) return <p className="text-navy-800/70">No campaign scheduled yet.</p>;
  return (
    <Rise className="grid gap-6 sm:grid-cols-2">
      {rows.map((c) => {
        const slot = TYPE_PHOTO[c.type] ?? "tropical-beach";
        const pct = Math.min(100, Math.round((c.registered / c.maxParticipants) * 100));
        return (
          <div key={c.id} className="group relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
              <Image src={c.coverImage.startsWith("/api/uploads/") ? c.coverImage : photo(slot).file} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgba(7,27,44,0.85))]" aria-hidden />
              <div className="absolute inset-x-0 bottom-0 p-5 text-ivory">
                <p className="font-mono text-[10px] tracking-[0.25em] uppercase">{CAMPAIGN_TYPE_META[c.type].label}</p>
                <h3 className="mt-1 font-display text-2xl leading-tight">
                  <Link href={`/campaigns/${c.id}`} className="after:absolute after:inset-0 after:content-['']">
                    {c.title}
                  </Link>
                </h3>
                <p className="mt-1 text-xs text-ivory/75">
                  {formatDate(c.startsAt)} · {c.spotCity}
                </p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ivory/25" role="progressbar" aria-label={`${c.title} registrations`} aria-valuemin={0} aria-valuemax={c.maxParticipants} aria-valuenow={c.registered}>
                  <div className="h-full rounded-full bg-aqua-300" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-xs">
                  {c.registered} / {c.maxParticipants} joined
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </Rise>
  );
}

const STRIPS: Array<{ slot: MediaSlot; label: string; alt: string }> = [
  { slot: "cleanup-bags", label: "Cleanups", alt: "Volunteers collecting litter into reusable bags" },
  { slot: "surfer-wave", label: "Surf days", alt: "A surfer riding a breaking wave" },
  { slot: "turtle", label: "Wildlife", alt: "A green sea turtle swimming" },
  { slot: "plastic-beach", label: "Observations", alt: "A beach strewn with plastic debris" },
  { slot: "lagoon", label: "Our coast", alt: "An emerald lagoon between limestone cliffs" },
];

/** Accordion of portrait strips: hover or focus expands one (pure CSS). */
function PhotoStrips() {
  return (
    <ul className="mx-auto mt-20 flex h-[60svh] max-w-7xl gap-2 px-4 sm:px-6" aria-label="Moments from the community">
      {STRIPS.map((s) => (
        <li key={s.slot} tabIndex={0} className="group relative flex-1 overflow-hidden rounded-2xl transition-[flex-grow] duration-700 ease-out outline-none hover:flex-[4] focus-visible:flex-[4] focus-visible:ring-2 focus-visible:ring-ocean-600">
          <Image src={photo(s.slot).file} alt={s.alt} fill sizes="(min-width: 1024px) 40vw, 60vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
          <span className="absolute inset-0 bg-navy-900/30 transition-opacity group-hover:opacity-0" aria-hidden />
          <span className="absolute bottom-4 left-4 origin-bottom-left translate-x-4 -rotate-90 font-mono text-[11px] tracking-[0.3em] whitespace-nowrap text-ivory uppercase">{s.label}</span>
        </li>
      ))}
    </ul>
  );
}

async function Arena() {
  const db = await getDb();
  const [weekly, groups] = await Promise.all([weeklyGroupLeaderboard(db), listGroups(db)]);
  const rows = weekly.length ? weekly.map((w) => ({ name: w.name, value: w.points, unit: "pts this week" })) : groups.slice(0, 4).map((g) => ({ name: g.name, value: g.members, unit: "members" }));
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <Rise as="ol" className="flex flex-col gap-4 self-end">
      {rows.slice(0, 4).map((r, i) => (
        <div key={r.name} className="flex items-center gap-4 rounded-2xl border border-ivory/15 bg-navy-950/30 p-4 backdrop-blur-sm">
          <span className="font-mono text-xs text-ivory/60">{String(i + 1).padStart(2, "0")}</span>
          <TeamEmblem name={r.name} size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{r.name}</p>
            <div className="mt-2 h-1.5 rounded-full bg-ivory/15">
              <div className="h-full rounded-full bg-reef-300" style={{ width: `${(r.value / max) * 100}%` }} />
            </div>
          </div>
          <span className="text-right">
            <span className="block font-condensed text-3xl font-extrabold tabular-nums">{r.value}</span>
            <span className="block text-[10px] text-ivory/60">{r.unit}</span>
          </span>
        </div>
      ))}
    </Rise>
  );
}

function GearStudio() {
  const products = listProducts().slice(0, 2);
  return (
    <div className="relative grid grid-cols-2 gap-6">
      {products.map((p, i) => (
        <Link key={p.slug} href={`/gear/${p.slug}`} className="group relative flex flex-col items-center" aria-label={`Open ${p.name}`}>
          <span data-depth={i === 0 ? "0.15" : "0.3"} className="relative block aspect-square w-full bg-sand-100">
            {p.images[0] && (
              // eslint-disable-next-line @next/next/no-img-element -- Decathlon CDN product photo from the data
              <img src={p.images[0]} alt="" className="h-full w-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:-translate-y-2 group-hover:scale-105" />
            )}
          </span>
          <span className="mt-2 h-3 w-2/3 rounded-full bg-navy-900/15 blur-md" aria-hidden />
          <span className="mt-3 text-center font-mono text-[10px] tracking-[0.2em] text-navy-800 uppercase">{p.complexity.level} product</span>
        </Link>
      ))}
    </div>
  );
}
