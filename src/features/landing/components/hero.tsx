"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const OceanScene = dynamic(() => import("./ocean-scene"), { ssr: false });

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Static fallback (no WebGL, reduced motion, or before the 3D chunk loads). */
function StaticOcean() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,#087E95_0%,#0b2a42_45%,#071B2C_75%)]" aria-hidden>
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-2/5 w-full">
        <path d="M0 220 C 240 170, 480 270, 720 220 S 1200 170, 1440 220 V320 H0 Z" fill="#4DE0D0" opacity="0.10" />
        <path d="M0 250 C 260 210, 520 300, 780 250 S 1220 210, 1440 250 V320 H0 Z" fill="#087E95" opacity="0.35" />
        <path d="M0 285 C 300 255, 560 320, 840 285 S 1260 260, 1440 285 V320 H0 Z" fill="#04111c" opacity="0.8" />
      </svg>
    </div>
  );
}

const WORDS = ["Surf.", "Connect.", "Protect."];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [use3d, setUse3d] = useState(false);
  const [visible, setVisible] = useState(true);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  // Load the 3D scene after first paint, only when it makes sense.
  useEffect(() => {
    if (reduce || !supportsWebGL()) return;
    const id = window.requestIdleCallback ? window.requestIdleCallback(() => setUse3d(true)) : window.setTimeout(() => setUse3d(true), 300);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));
  }, [reduce]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative -mt-16 flex min-h-[100svh] items-center overflow-hidden">
      <StaticOcean />
      {use3d && (
        <div className="absolute inset-0 animate-[fadein_1.2s_ease-out]">
          <OceanScene active={visible} />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-900/70 via-transparent to-navy-900" aria-hidden />

      <motion.div style={reduce ? undefined : { y: titleY, opacity: fade }} className="relative mx-auto w-full max-w-7xl px-4 pt-24 sm:px-6">
        <p className="text-xs font-semibold tracking-[0.35em] text-aqua-300 uppercase">Ocean Pulse</p>
        <h1 id="hero-title" className="mt-4 font-display text-6xl leading-[0.95] text-sand-100 sm:text-8xl lg:text-[9rem]">
          {WORDS.map((word, i) => (
            <motion.span
              key={word}
              className="mr-[0.25em] inline-block"
              initial={reduce ? false : { opacity: 0, y: 40, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.15 + i * 0.18, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              {i === 2 ? <span className="text-aqua-300">{word}</span> : word}
            </motion.span>
          ))}
        </h1>
        <motion.p
          className="mt-6 max-w-xl text-lg text-sand-100/85 sm:text-xl"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.8 }}
        >
          Transform every ocean experience into an opportunity to protect the ocean. Log your sessions, report what you see, and act together
          for your beach.
        </motion.p>
        <motion.div
          className="pointer-events-auto mt-8 flex flex-wrap gap-3"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          <Button asChild size="lg">
            <Link href="/sign-up">
              Join the swell <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/explore">Explore the coast</Link>
          </Button>
        </motion.div>
      </motion.div>

      <a href="#pulse" className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-xs text-mist hover:text-sand-100">
        Dive in <ArrowDown className="size-4 motion-safe:animate-bounce" aria-hidden />
      </a>
    </section>
  );
}
