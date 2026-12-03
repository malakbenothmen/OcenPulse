"use client";

import { ChevronDown, LogOut, Megaphone, TriangleAlert, UserRound, Waves } from "lucide-react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { startTransition } from "react";
import { signOutAction } from "../server/actions";
import type { Avatar } from "../schema";
import { AvatarChip } from "./avatar-chip";

const itemClass =
  "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-sand-100 outline-none data-[highlighted]:bg-white/10 [&_svg]:size-4 [&_svg]:text-aqua-300";

export function UserMenu({ displayName, avatar }: { displayName: string; avatar: Avatar }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-white/10">
        <AvatarChip avatar={avatar} size="sm" label="" />
        <span className="hidden max-w-28 truncate text-sm sm:block">{displayName}</span>
        <ChevronDown className="size-4 text-mist" aria-hidden />
        <span className="sr-only">Open account menu</span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-56 rounded-2xl border border-white/10 bg-navy-900/95 p-1.5 shadow-glow backdrop-blur-md"
        >
          <DropdownMenu.Label className="px-3 py-2 text-xs text-mist">Signed in as {displayName}</DropdownMenu.Label>
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href="/me">
              <UserRound /> My profile
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href="/surf/new">
              <Waves /> Log a surf session
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href="/reports/new">
              <TriangleAlert /> Report an observation
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href="/campaigns/new">
              <Megaphone /> Create a campaign
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-white/10" />
          {/* Call the action directly: a <form> inside the portal unmounts when the menu closes. */}
          <DropdownMenu.Item className={itemClass} onSelect={() => startTransition(() => signOutAction())}>
            <LogOut /> Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
