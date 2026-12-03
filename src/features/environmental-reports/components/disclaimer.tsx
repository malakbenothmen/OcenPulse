import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { OBSERVATION_DISCLAIMER } from "../domain";

export function ObservationDisclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("flex gap-2 rounded-xl border border-white/10 bg-navy-950/50 px-4 py-3 text-xs text-mist", className)}>
      <Info className="size-4 shrink-0 text-aqua-300" aria-hidden />
      {OBSERVATION_DISCLAIMER}
    </p>
  );
}
