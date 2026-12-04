"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/shared/motion/magnetic";
import { photo } from "@/config/media";
import { getGsap, prefersReducedMotion } from "@/lib/motion/gsap";
import { createController } from "../three/controller";

const OceanWorld = dynamic(() => import("../three/ocean-world"), { ssr: false });

const INTRO_KEY = "op:intro-seen";
const hero = photo("wave-break");

/**
 * Runs before paint (inline script): decides whether the cinematic intro plays,
 * so neither the cover nor the hero flashes. Skipped when already seen this
 * session, with reduced motion, Save-Data, or without WebGL.
 */
export const INTRO_DECISION_SCRIPT = `(function(){try{var d=document.documentElement;var seen=sessionStorage.getItem('${INTRO_KEY}');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;var sd=navigator.connection&&navigator.connection.saveData;var c=document.createElement('canvas');var gl=!!(c.getContext('webgl2')||c.getContext('webgl'));d.dataset.intro=(!seen&&!rm&&!sd&&gl)?'play':'skip';d.dataset.webgl=gl?'1':'0';}catch(e){document.documentElement.dataset.intro='skip';}})();`;

function readEnv() {
  const d = document.documentElement.dataset;
  const lite = window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
  return { intro: d.intro === "play", webgl: d.webgl === "1" && !prefersReducedMotion(), lite };
}

export function ImmersiveHero() {
  const section = useRef<HTMLElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const ctrl = useRef(createController(false));
  const [env, setEnv] = useState<{ intro: boolean; webgl: boolean; lite: boolean } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  const finish = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const e = readEnv();
    ctrl.current = createController(e.intro);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capabilities are only known in the browser
    setEnv(e);
    setPlaying(e.intro);
  }, []);

  // Intro timeline
  useEffect(() => {
    if (!env || !playing) return;
    const { gsap } = getGsap();
    const c = ctrl.current;
    document.documentElement.style.overflow = "hidden";
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
    tl.to(".intro-black", { opacity: 0, duration: 1.6 }, 0)
      .to(c, { camZ: 8.2, camY: 2.6, duration: 3.2 }, 0.2)
      .to(c, { swell: 1.35, duration: 1.8 }, 0.9)
      .to(c, { crestX: 12, duration: 4.6, ease: "none" }, 0.9)
      .to(c, { particles: 1, duration: 1 }, 1.4)
      .to(c, { surferOpacity: 1, duration: 0.4 }, 1.9)
      .fromTo(c, { surferX: -9 }, { surferX: 9, duration: 3.4, ease: "none" }, 1.9)
      .to(c, { surferDive: 1, duration: 0.7, ease: "power2.in" }, 4.7)
      .fromTo(".intro-letter", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.8, ease: "expo.out" }, 4.4)
      .fromTo(".intro-slogan", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7 }, 5.1)
      .to(c, { swell: 0.55, duration: 1.2 }, 5.4)
      .to(".intro-content", { opacity: 0, scale: 1.08, filter: "blur(8px)", duration: 0.7, ease: "power2.in" }, 6.4)
      .to(overlay.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, ease: "expo.inOut" }, 6.6);
    const done = () => {
      tl.kill();
      Object.assign(c, { swell: 0.55, camZ: 7.5, camY: 2.4, particles: 1, surferDive: 0, surferOpacity: 1, idle: true });
      document.documentElement.style.overflow = "";
      document.documentElement.dataset.intro = "skip";
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        /* private mode: the intro may replay next visit */
      }
      setPlaying(false);
    };
    finish.current = done;
    tl.eventCallback("onComplete", done);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && done();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      tl.kill();
      document.documentElement.style.overflow = "";
    };
  }, [env, playing]);

  // Hero reveal + scroll dive (after the intro)
  useEffect(() => {
    if (!env || playing || !section.current) return;
    const { gsap, ScrollTrigger } = getGsap();
    const reduce = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.fromTo(".hero-line > span", { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.12, ease: "expo.out" });
        gsap.fromTo(".hero-fade", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.5, stagger: 0.12 });
      }
      ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          ctrl.current.camY = 2.4 - p * 3.4;
          ctrl.current.lookY = -p * 2.5;
          ctrl.current.depth = p;
        },
      });
      if (!reduce) gsap.to(".hero-copy", { yPercent: -35, opacity: 0, ease: "none", scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: true } });
    }, section);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.02 });
    io.observe(section.current);
    return () => {
      ctx.revert();
      io.disconnect();
    };
  }, [env, playing]);

  return (
    <section ref={section} aria-labelledby="hero-title" className="relative -mt-16 flex min-h-[100svh] items-end overflow-hidden bg-navy-900 pb-24 sm:items-center sm:pb-0">
      {/* Photo fallback (also the first paint): real surfing photography */}
      <Image src={hero.file} alt="" fill priority sizes="100vw" className="object-cover object-[60%_50%] opacity-70" />
      {env?.webgl && (
        <div className="absolute inset-0 animate-[fadein_1.2s_ease-out]">
          <OceanWorld ctrl={ctrl} active={visible} lite={env.lite} />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,27,44,0.55)_0%,rgba(7,27,44,0.05)_40%,rgba(7,27,44,0.85)_100%)]" aria-hidden />

      <div className="hero-copy relative mx-auto w-full max-w-7xl px-4 pt-28 sm:px-6">
        <p className="hero-fade font-mono text-[11px] tracking-[0.35em] text-aqua-200 uppercase">01 / 06 — Enter the ocean</p>
        <h1 id="hero-title" className="mt-5 chapter-word text-[17vw] text-ivory sm:text-[12vw] lg:text-[10.5rem]">
          <span className="hero-line mask-line">
            <span>Surf.</span>
          </span>
          <span className="hero-line mask-line">
            <span>Connect.</span>
          </span>
          <span className="hero-line mask-line">
            <span className="text-aqua-300">Protect.</span>
          </span>
        </h1>
        <p className="hero-fade mt-6 max-w-xl text-base text-ivory/85 sm:text-lg">
          Every wave brings an opportunity to make a difference. Explore the coast, connect with your community and turn every ocean experience
          into meaningful action.
        </p>
        <div className="hero-fade mt-8 flex flex-wrap gap-4">
          <Magnetic>
            <Link href="/sign-up" className="group inline-flex h-14 items-center gap-3 rounded-full bg-aqua-300 px-8 font-medium text-navy-900 transition-colors hover:bg-ivory">
              Join the Swell <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </Magnetic>
          <Magnetic>
            <Link href="/explore" className="inline-flex h-14 items-center rounded-full border border-ivory/40 px-8 font-medium text-ivory backdrop-blur-sm transition-colors hover:border-ivory hover:bg-ivory/10">
              Explore the Ocean
            </Link>
          </Magnetic>
        </div>
      </div>

      <a href="#chapter-dive" className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 font-mono text-[10px] tracking-[0.35em] text-ivory/70 uppercase hover:text-ivory">
        Scroll <ArrowDown className="size-4 motion-safe:animate-bounce" aria-hidden />
      </a>

      {playing && (
        <div ref={overlay} className="fixed inset-0 z-[80] [clip-path:inset(0%_0%_0%_0%)]" role="dialog" aria-modal="true" aria-label="Ocean Pulse introduction">
          <div className="intro-black absolute inset-0 bg-abyss" aria-hidden />
          <div className="intro-content absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="chapter-word flex overflow-hidden text-[18vw] text-ivory sm:text-[11rem]" aria-label="Ocean Pulse">
              {"OCEAN PULSE".split("").map((ch, i) => (
                <span key={i} className="intro-letter inline-block opacity-0" aria-hidden>
                  {ch === " " ? " " : ch}
                </span>
              ))}
            </p>
            <p className="intro-slogan mt-4 font-mono text-xs tracking-[0.4em] text-aqua-200 uppercase opacity-0 sm:text-sm">Enter the ocean. Become the change.</p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => finish.current()}
            className="absolute right-5 bottom-5 rounded-full border border-ivory/40 px-5 py-2.5 font-mono text-xs tracking-[0.25em] text-ivory uppercase backdrop-blur hover:bg-ivory/10"
          >
            Skip intro
          </button>
        </div>
      )}
    </section>
  );
}
