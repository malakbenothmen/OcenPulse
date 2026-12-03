"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/errors/action";

/** useActionState adapter for our Server Actions (which take a single FormData/object arg). */
export function useFormAction<T>(action: (input: FormData) => Promise<ActionResult<T>>) {
  return useActionState<ActionResult<T> | null, FormData>((_prev, formData) => action(formData), null);
}

export function fieldErrorsOf(state: ActionResult<unknown> | null): Record<string, string[] | undefined> {
  return state && !state.ok ? (state.fieldErrors ?? {}) : {};
}
