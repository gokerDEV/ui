"use client";

import type * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReCheckboxProps
  extends Omit<
      React.ComponentProps<typeof Checkbox>,
      "name" | "className" | "checked" | "onCheckedChange"
    >,
    ReFormFieldProps {}

export function ReCheckbox({
  className,
  name,
  label,
  description,
  required,
  disabled,
  ...props
}: ReCheckboxProps) {
  return (
    <ReFieldShell
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
      layout="inline"
    >
      {({ field, id, describedBy, invalid }) => (
        <Checkbox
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
