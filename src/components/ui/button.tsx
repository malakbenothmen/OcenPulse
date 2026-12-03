import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-aqua-300 text-navy-900 hover:bg-aqua-200 hover:shadow-glow",
        secondary: "border border-white/15 bg-navy-800 text-sand-100 hover:border-aqua-300/60 hover:bg-navy-700",
        outline: "border border-aqua-300/50 text-aqua-300 hover:bg-aqua-300/10",
        ghost: "text-sand-100 hover:bg-white/8",
        sand: "bg-sand-100 text-navy-900 hover:bg-white",
        danger: "bg-coral-400 text-navy-900 hover:bg-coral-400/85",
        link: "rounded-none px-0 text-aqua-300 underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-5 text-sm",
        lg: "h-13 px-7 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
