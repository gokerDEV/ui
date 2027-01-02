"use client";

import type * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReInputProps
  extends Omit<React.ComponentProps<typeof Input>, "name" | "className">,
    ReFormFieldProps {
  /** Class applied directly to the <Input> element (while className styles the field wrapper). */
  inputClassName?: string;
}

export function ReInput({
  className,
  inputClassName,
  type = "text",
  name,
  label,
  description,
  required,
  disabled,
  ...props
}: ReInputProps) {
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
        <Input
          id={id}
          type={type}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className={cn("reform-element", inputClassName)}
          {...props}
          name={field.name}
          ref={field.ref}
          disabled={field.disabled}
          onBlur={field.onBlur}
          value={
            type === "number"
              ? field.value === undefined || field.value === null
                ? ""
                : String(field.value)
              : (field.value ?? "")
          }
          onChange={(e) => {
            if (type === "number") {
              const raw = e.target.value;
              field.onChange(raw === "" ? undefined : Number(raw));
            } else {
              field.onChange(e.target.value);
            }
          }}
        />
      )}
    </ReFieldShell>
  );
}
