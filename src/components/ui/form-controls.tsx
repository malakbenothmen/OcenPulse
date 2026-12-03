import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-xl border border-white/12 bg-navy-950/60 px-4 text-sand-100 placeholder:text-mist/70 transition-colors hover:border-white/25 focus-visible:border-aqua-300 focus-visible:outline-none aria-invalid:border-coral-400 disabled:opacity-60";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldBase, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-28 py-3", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(fieldBase, "h-11 appearance-none bg-navy-950", className)} {...props}>
      {children}
    </select>
  );
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("text-sm font-medium text-sand-100", className)} {...props} />;
}

type FieldProps = {
  id: string;
  label: string;
  hint?: ReactNode;
  errors?: string[];
  children: ReactNode;
  className?: string;
};

/** Label + control + hint + error, wired with aria attributes by id convention. */
export function Field({ id, label, hint, errors, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !errors?.length && (
        <p id={`${id}-hint`} className="text-xs text-mist">
          {hint}
        </p>
      )}
      {errors?.length ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-coral-400">
          {errors[0]}
        </p>
      ) : null}
    </div>
  );
}

/** Spread onto the control inside a <Field> to link hint/error text. */
export function fieldAria(id: string, errors?: string[]) {
  return {
    id,
    name: id,
    "aria-invalid": errors?.length ? true : undefined,
    "aria-describedby": errors?.length ? `${id}-error` : `${id}-hint`,
  } as const;
}
