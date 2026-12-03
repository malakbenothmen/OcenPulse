"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { FormMessage } from "@/components/shared/form-message";
import { Button } from "@/components/ui/button";
import { Field, fieldAria, Input, Select, Textarea } from "@/components/ui/form-controls";
import { fieldErrorsOf, useFormAction } from "@/hooks/use-form-action";
import type { SpotOption } from "@/features/spots/server/queries";
import { createGroupAction } from "../server/actions";

export function CreateGroupForm({ spots }: { spots: SpotOption[] }) {
  const [state, onSubmit, pending] = useFormAction(createGroupAction);
  const errors = fieldErrorsOf(state);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <Field id="name" label="Group name" errors={errors.name} hint="e.g. Hammamet Ocean Guardians">
        <Input {...fieldAria("name", errors.name)} required maxLength={60} />
      </Field>
      <Field id="description" label="What does your group do?" errors={errors.description}>
        <Textarea {...fieldAria("description", errors.description)} maxLength={500} />
      </Field>
      <Field id="homeSpotId" label="Home beach">
        <Select {...fieldAria("homeSpotId")} defaultValue="">
          <option value="">No home beach</option>
          {spots.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} — {s.city}
            </option>
          ))}
        </Select>
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Who can join?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { value: "public", title: "Public", text: "Anyone can join from the group page." },
            { value: "private", title: "Invite only", text: "Members join with your invite link." },
          ].map((opt) => (
            <label key={opt.value} className="cursor-pointer">
              <input type="radio" name="visibility" value={opt.value} defaultChecked={opt.value === "public"} className="peer sr-only" />
              <span className="block rounded-xl border border-white/12 p-3 peer-checked:border-aqua-300 peer-checked:bg-aqua-300/10 peer-focus-visible:ring-2 peer-focus-visible:ring-aqua-300">
                <span className="block text-sm font-medium">{opt.title}</span>
                <span className="block text-xs text-mist">{opt.text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <FormMessage state={state} />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating…" : "Create group"}
        </Button>
      </div>
    </form>
  );
}

/** Copyable invite link (built from the current origin on the client). */
export function InviteLink({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const path = `/join/${code}`;
  return (
    <div className="flex items-center gap-2">
      <code className="flex-1 truncate rounded-lg bg-navy-950/70 px-3 py-2 text-sm text-aqua-200">{path}</code>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label={copied ? "Invite link copied" : "Copy invite link"}
        onClick={async () => {
          await navigator.clipboard.writeText(`${window.location.origin}${path}`);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
    </div>
  );
}
