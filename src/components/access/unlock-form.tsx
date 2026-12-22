"use client";

import { Button } from "@base-ui/react/button";
import { Field } from "@base-ui/react/field";
import { Form } from "@base-ui/react/form";
import { useActionState } from "react";
import { unlockProject, type UnlockState } from "@/app/work/[slug]/actions";

type UnlockFormProps = {
  slug: string;
  /** Error carried over from a failed resume link (/unlock). */
  initialError?: string;
};

/** "Have a code?" field on a gated project's front door. */
export function UnlockForm({ slug, initialError }: UnlockFormProps) {
  const [state, formAction, pending] = useActionState<UnlockState, FormData>(
    unlockProject,
    initialError ? { errors: { code: initialError } } : {},
  );

  return (
    <Form action={formAction} errors={state.errors} className="flex flex-col gap-3">
      <input type="hidden" name="slug" value={slug} />
      <Field.Root name="code" className="flex flex-col gap-2">
        <Field.Label className="font-medium">Have a code?</Field.Label>
        <div className="flex flex-wrap gap-2">
          <Field.Control
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="ACME-XXXXXXXX"
            className="min-w-0 flex-1 rounded-md border border-border bg-bg px-3 py-2 font-mono text-base uppercase placeholder:normal-case placeholder:text-fg-muted data-[invalid]:border-fg"
          />
          <Button
            type="submit"
            disabled={pending}
            focusableWhenDisabled
            className="rounded-md bg-accent px-4 py-2 font-medium text-accent-fg transition-opacity duration-(--duration-fast) ease-out data-[disabled]:opacity-60"
          >
            {pending ? "Checking…" : "Unlock"}
          </Button>
        </div>
        {/* Always mounted, so a new error is announced when it appears. */}
        <div aria-live="polite">
          <Field.Error className="text-sm" />
        </div>
      </Field.Root>
    </Form>
  );
}
