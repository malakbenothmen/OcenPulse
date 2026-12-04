import { Suspense, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/display";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

type SiteHeaderProps = {
  /** Session-dependent area; streamed behind Suspense so the shell stays static. */
  userArea: ReactNode;
  transparent?: boolean;
};

export function SiteHeader({ userArea, transparent = false }: SiteHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur-md",
        transparent ? "border-transparent bg-navy-950/30" : "border-white/8 bg-navy-900/80",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-full focus:bg-aqua-300 focus:px-4 focus:py-2 focus:text-navy-900"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <NavLinks />
        <div className="flex items-center gap-2">
          <Suspense fallback={<Skeleton className="h-9 w-24 rounded-full" />}>{userArea}</Suspense>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/8 pb-24 lg:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-mist sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>
          <span className="font-display text-sand-100">Ocean Pulse</span> — Surf. Connect. Protect.
        </p>
        <p className="max-w-xl text-xs">
          Community observations are visual reports, not scientific water-quality analyses. Points and
          rewards have no monetary value.{" "}
          <a href="/credits" className="underline underline-offset-2 hover:text-sand-100">
            Photo credits
          </a>
        </p>
      </div>
    </footer>
  );
}
