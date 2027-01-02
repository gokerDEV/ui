"use client";

import type * as React from "react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReSwitchProps
  extends Omit<
      React.ComponentProps<typeof Switch>,
      "name" | "className" | "checked" | "onCheckedChange"
    >,
    ReFormFieldProps {
  /** Render inside a bordered card row (great for admin settings panels). */
  bordered?: boolean;
}

export function ReSwitch({
  className,
  name,
  label,
  description,
  required,
  disabled,
  bordered = true,
  ...props
}: ReSwitchProps) {
  return (
    <ReFieldShell
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      layout="inline"
      className={cn(
        bordered && "border-input bg-background rounded-md border px-3 py-2.5",
        className,
      )}
    >
      {({ field, id, describedBy, invalid }) => (
        <Switch
          id={id}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          disabled={field.disabled}
          checked={Boolean(field.value)}
          onCheckedChange={(checked) => field.onChange(Boolean(checked))}
          {...props}
        />
      )}
    </ReFieldShell>
  );
}
