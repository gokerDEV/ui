"use client";

import type * as React from "react";
import { useFormContext, useFormState } from "react-hook-form";
import { cn } from "@/lib/utils";

export interface ReErrorAreaProps extends React.ComponentProps<"div"> {
  /** Defaults to "root" to display server and form-level errors. */
  name?: string;
}

export function ReErrorArea({
  className,
  name = "root",
  ...props
}: ReErrorAreaProps) {
  const { control } = useFormContext();
  const { errors } = useFormState({ control, name });

  const rawError = errors[name];
  const messages: string[] = [];

  if (rawError && typeof rawError === "object") {
    if ("message" in rawError && typeof rawError.message === "string" && rawError.message) {
      messages.push(rawError.message);
    } else if (name === "root") {
      for (const entry of Object.values(
        rawError as Record<string, { message?: unknown }>,
      )) {
        if (entry && typeof entry.message === "string" && entry.message) {
          messages.push(entry.message);
        }
      }
    }
  }

  if (messages.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      data-slot="re-error-area"
      className={cn(
        "reform-errorarea border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-xs font-medium",
        className,
      )}
      {...props}
    >
      {messages.length === 1 ? (
        <p>{messages[0]}</p>
      ) : (
        <ul className="list-disc space-y-1 pl-4">
          {messages.map((msg, idx) => (
            <li key={`${msg}-${idx}`}>{msg}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
