import { ArrowRight, Dices, Megaphone, ShoppingBag, Trophy, Waves } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Reveal } from "@/components/shared/motion/motion-block";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { CampaignCard } from "@/features/campaigns/components/campaign-card";
import { CampaignCover } from "@/features/campaigns/components/campaign-cover";
import { listCampaigns } from "@/features/campaigns/server/queries";
import { getImpactSplit, getTotals } from "@/features/dashboard/server/queries";
import { communityValidatedPoints } from "@/features/gamification/server/queries";
import { ImmersiveHero, INTRO_DECISION_SCRIPT } from "@/features/landing/components/immersive-hero";
import { ParallaxBand } from "@/features/landing/components/parallax-band";
import { getDb } from "@/lib/db/client";

export default function LandingPage() {
  return (
    <>
      {/* Decides before paint whether the cinematic intro plays (no flash). */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_DECISION_SCRIPT }} />
      <ImmersiveHero />
      <section id="pulse" aria-label="Live community figures" className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6">
        <Suspense fallback={<Skeleton className="h-28" />}>
          <LiveStats />
        </Suspense>
      </section>

      <ParallaxBand className="py-20" background={<CampaignCover cover="preset:sunrise" className="opacity-25" />}>
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <Reveal>
            <Feature
              icon={<Megaphone />}
              eyebrow="Ocean Campaigns"
              title="One beach, one mission"
              text="Any group can turn an idea into a cleanup, an awareness day or a community surf day — with a guided studio, a safety framework, and results verified by a second organizer."
              href="/campaigns"
              cta="See campaigns"
            />
          </Reveal>
          <Suspense fallback={<Skeleton className="h-96" />}>
            <UpcomingCampaigns />
          </Suspense>
        </div>
      </ParallaxBand>

      <section className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-20 sm:px-6 md:grid-cols-3">
        <Reveal>
          <Feature icon={<Trophy />} eyebrow="Ocean Challenges" title="Groups challenge groups" text="Beach Guardians, Ocean Explorer, Community Impact… scored only on verified actions, so quality and cooperation win." href="/challenges" cta="See challenges" />
        </Reveal>
        <Reveal delay={0.1}>
          <Feature icon={<ShoppingBag />} eyebrow="Smart Gear" title="Product sheets that adapt to you" text="A simple sock stays simple, a gravel bike gets technical. Beginner, Intermediate or Expert changes the structure — every fact from Decathlon data." href="/gear" cta="Try Smart Gear" />
        </Reveal>
        <Reveal delay={0.2}>
          <Feature icon={<Dices />} eyebrow="Ocean Quest" title="No stakes. Only waves." text="Spin the Mission Wheel, flip Mystery Cards, fill the Community Jackpot. Casino thrills, zero money — every draw is an action for the ocean." href="/quest" cta="Play Ocean Quest" />
        </Reveal>
      </section>

      <ParallaxBand className="py-20" background={<CampaignCover cover="preset:waves" className="opacity-30" />}>
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Reveal>
            <Waves className="mx-auto size-10 text-aqua-300" aria-hidden />
            <h2 className="mt-4 font-display text-4xl sm:text-6xl">Your sessions become evidence</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-sand-100/85">
              Surfers are in the water all year, but bathing water is only monitored in summer. Log time in the water, attendance and what you
              observe: Ocean Pulse turns it into anonymised open data for associations like Surfrider.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/surf/new">
                  Log a session <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/explore">See the dashboard</Link>
              </Button>
            </div>
            <p className="mt-6 text-xs text-mist">Community observations are visual reports, not scientific water-quality analyses.</p>
          </Reveal>
        </div>
      </ParallaxBand>
    </>
  );
}

function Feature({ icon, eyebrow, title, text, href, cta }: { icon: React.ReactNode; eyebrow: string; title: string; text: string; href: string; cta: string }) {
  return (
    <div className="flex h-full flex-col gap-3">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-aqua-300/15 text-aqua-300 [&_svg]:size-5">{icon}</span>
      <p className="text-xs font-semibold tracking-[0.25em] text-aqua-300 uppercase">{eyebrow}</p>
      <h2 className="font-display text-3xl sm:text-4xl">{title}</h2>
      <p className="text-mist">{text}</p>
      <Link href={href as "/"} className="mt-auto inline-flex items-center gap-1 pt-2 text-sm text-aqua-300 hover:underline">
        {cta} <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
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
      <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col border-l-2 border-aqua-300/50 pl-4">
            <dt className="mt-1 text-sm text-mist">{s.label}</dt>
            <dd className="order-first font-display text-5xl text-sand-100 tabular-nums">{s.value.toLocaleString("en-GB")}</dd>
          </div>
        ))}
      </dl>
      {t.demoRows > 0 && <p className="mt-4 text-xs text-mist">Live figures from this instance, including fictional demo data.</p>}
    </div>
  );
}

async function UpcomingCampaigns() {
  const rows = await listCampaigns(await getDb(), { when: "upcoming", limit: 2 });
  if (rows.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-white/15 p-10 text-center text-mist">
        No campaign scheduled yet —{" "}
        <Link href="/campaigns/new" className="text-aqua-300 hover:underline">
          start the first one
        </Link>
        .
      </div>
    );
  }
  return (
    <ul className="grid gap-5 sm:grid-cols-2">
      {rows.map((c) => (
        <li key={c.id}>
          <CampaignCard campaign={c} />
        </li>
      ))}
    </ul>
  );
}
