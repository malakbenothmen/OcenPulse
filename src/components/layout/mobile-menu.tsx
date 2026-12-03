"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { isActive, NAV_ITEMS } from "@/config/nav";
import { cn } from "@/lib/utils";
import { NavIcon } from "./nav-icon";

/** Full navigation sheet for small screens (Radix Dialog: focus trap + Esc). */
export function MobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="inline-flex size-10 items-center justify-center rounded-full text-sand-100 hover:bg-white/10 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[min(20rem,85vw)] flex-col gap-6 border-l border-white/10 bg-navy-900 p-6">
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-display text-xl">Navigate</Dialog.Title>
            <Dialog.Close className="rounded-full p-2 hover:bg-white/10" aria-label="Close menu">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Main navigation</Dialog.Description>
          <nav aria-label="Mobile">
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-3",
                        active ? "bg-white/10 text-aqua-300" : "text-sand-100 hover:bg-white/5",
                      )}
                    >
                      <NavIcon name={item.icon} className="size-5" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
