import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8", className)}>
      <circle cx="16" cy="16" r="15" fill="#087E95" opacity="0.35" />
      <path
        d="M3 18c3 0 3-3 6-3s3 3 6 3 3-7 5-7 2 9 4 9 3-2 5-2"
        fill="none"
        stroke="#4DE0D0"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Ocean Pulse home">
      <LogoMark />
      <span className="font-display text-xl tracking-tight text-sand-100">
        Ocean <span className="text-aqua-300">Pulse</span>
      </span>
    </Link>
  );
}
