"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Section whose decorative background drifts slower than the content (parallax). */
export function ParallaxBand({ children, className, background }: { children: ReactNode; className?: string; background: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  return (
    <section ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div style={reduce ? undefined : { y }} className="absolute -inset-y-[15%] inset-x-0" aria-hidden>
        {background}
      </motion.div>
      <div className="relative">{children}</div>
    </section>
  );
}
