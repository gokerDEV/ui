"use client";

import type * as React from "react";
import { useFormContext, useFormState } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ReSubmitProps
  extends Omit<React.ComponentProps<typeof Button>, "children"> {
  /** Disable submit button until the user modifies at least one field (ideal for edit forms). */
  disableWhenPristine?: boolean;
  children: React.ReactNode | ((isSubmitting: boolean) => React.ReactNode);
}

export function ReSubmit({
  className,
  disableWhenPristine = false,
  disabled,
  children,
  ...props
}: ReSubmitProps) {
  const { control } = useFormContext();
  const { isSubmitting, isDirty, disabled: formDisabled } = useFormState({
    control,
  });

  const isDisabled =
    Boolean(disabled) ||
    Boolean(formDisabled) ||
    isSubmitting ||
    (disableWhenPristine && !isDirty);

  return (
    <Button
      type="submit"
      data-slot="re-submit"
      className={cn("w-full", className)}
      disabled={isDisabled}
      aria-busy={isSubmitting}
      {...props}
    >
      {typeof children === "function" ? children(isSubmitting) : children}
    </Button>
  );
}
