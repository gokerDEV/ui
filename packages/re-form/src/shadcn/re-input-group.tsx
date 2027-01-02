"use client";

import type * as React from "react";
import { useFormContext, useFormState } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface ReInputGroupProps extends React.ComponentProps<"div"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  /** Field names contained inside this group so their validation messages render cleanly below the group without DOM scraping. */
  names?: string[];
  children: React.ReactNode;
}

export function ReInputGroup({
  children,
  className,
  label,
  description,
  names = [],
  ...props
}: ReInputGroupProps) {
  const { control } = useFormContext();
  const { errors } = useFormState({ control, name: names });

  const messages: string[] = [];
  for (const fieldName of names) {
    const err = errors[fieldName];
    if (err && typeof err === "object" && "message" in err && typeof err.message === "string") {
      messages.push(err.message);
    }
  }

  return (
    <div data-slot="re-input-group" className={cn("grid gap-1.5", className)}>
      {label && (
        <Label className={cn(messages.length > 0 && "text-destructive")}>
          {label}
        </Label>
      )}

      <div
        {...props}
        className={cn(
          "border-input bg-background focus-within:ring-ring flex w-full items-center overflow-hidden rounded-md border shadow-xs transition-colors focus-within:ring-2",
          "[&_input]:rounded-none [&_input]:border-0 [&_input]:shadow-none [&_input]:focus-visible:ring-0",
          "[&_button]:rounded-none [&_button]:border-0",
          "[&_.reform-message]:hidden",
          messages.length > 0 && "border-destructive",
        )}
      >
        {children}
      </div>

      {description && (
        <p className="text-muted-foreground text-xs leading-relaxed">
          {description}
        </p>
      )}

      {messages.map((msg, idx) => (
        <p
          key={`${msg}-${idx}`}
          role="alert"
          className="text-destructive text-xs font-medium"
        >
          {msg}
        </p>
      ))}
    </div>
  );
}
