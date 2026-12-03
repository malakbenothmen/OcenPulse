import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({ eyebrow, title, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn("flex flex-col gap-4 pb-8 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold tracking-[0.25em] text-aqua-300 uppercase">{eyebrow}</p>
        )}
        <h1 className="font-display text-4xl leading-tight text-sand-100 md:text-5xl">{title}</h1>
        {description && <p className="mt-3 text-base text-mist">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  );
}

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-white/15 px-6 py-12 text-center">
      {icon && <div className="text-aqua-300 [&_svg]:size-8">{icon}</div>}
      <h2 className="font-display text-xl text-sand-100">{title}</h2>
      {description && <p className="max-w-md text-sm text-mist">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
