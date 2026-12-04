import { Anchor, Fish, Sailboat, Shell, Shrimp, Sun, Turtle, Waves, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Avatar } from "../schema";

export const AVATAR_META: Record<Avatar, { icon: LucideIcon; label: string; ring: string }> = {
  turtle: { icon: Turtle, label: "Sea turtle", ring: "border-aqua-300" },
  fish: { icon: Fish, label: "Reef fish", ring: "border-sun-300" },
  shell: { icon: Shell, label: "Shell", ring: "border-sand-100" },
  shrimp: { icon: Shrimp, label: "Shrimp", ring: "border-coral-400" },
  anchor: { icon: Anchor, label: "Anchor", ring: "border-ocean-400" },
  sailboat: { icon: Sailboat, label: "Sailboat", ring: "border-aqua-200" },
  waves: { icon: Waves, label: "Wave", ring: "border-ocean-400" },
  sun: { icon: Sun, label: "Sun", ring: "border-sun-300" },
};

const SIZES = { sm: "size-8 [&_svg]:size-4", md: "size-11 [&_svg]:size-5", lg: "size-20 [&_svg]:size-9" };

/** Themed avatar drawn as a casino chip (dashed rim) with a marine emblem. */
export function AvatarChip({
  avatar,
  size = "md",
  className,
  label,
}: {
  avatar: Avatar;
  size?: keyof typeof SIZES;
  className?: string;
  label?: string;
}) {
  const meta = AVATAR_META[avatar] ?? AVATAR_META.turtle;
  const Icon = meta.icon;
  return (
    <span
      {...(label === "" ? { "aria-hidden": true } : { role: "img", "aria-label": label ?? `${meta.label} avatar` })}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full border-[3px] border-dashed bg-navy-800 text-sand-100",
        meta.ring,
        SIZES[size],
        className,
      )}
    >
      <span className="absolute inset-[3px] rounded-full border border-white/15" aria-hidden />
      <Icon aria-hidden />
    </span>
  );
}
