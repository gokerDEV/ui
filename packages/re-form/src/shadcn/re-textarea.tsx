"use client";

import type * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReTextareaProps
  extends Omit<React.ComponentProps<typeof Textarea>, "name" | "className">,
    ReFormFieldProps {
  /** Class applied directly to the <Textarea> element. */
  textareaClassName?: string;
}

export function ReTextarea({
  className,
  textareaClassName,
  name,
  label,
  description,
  required,
  disabled,
  ...props
}: ReTextareaProps) {
  return (
    <ReFieldShell
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
    >
      {({ field, id, describedBy, invalid }) => (
        <Textarea
          id={id}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className={cn("reform-element resize-y", textareaClassName)}
          {...props}
          name={field.name}
          ref={field.ref}
          disabled={field.disabled}
          onBlur={field.onBlur}
          value={field.value ?? ""}
          onChange={(e) => field.onChange(e.target.value)}
        />
      )}
    </ReFieldShell>
  );
}
