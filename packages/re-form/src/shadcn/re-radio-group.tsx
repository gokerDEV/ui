"use client";

import type * as React from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReRadioGroupOption {
  label: React.ReactNode;
  value: string;
  disabled?: boolean;
}

export interface ReRadioGroupProps extends ReFormFieldProps {
  options: ReRadioGroupOption[];
  orientation?: "vertical" | "horizontal";
  listClassName?: string;
}

export function ReRadioGroup({
  className,
  listClassName,
  name,
  label,
  description,
  required,
  disabled,
  options,
  orientation = "vertical",
}: ReRadioGroupProps) {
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
        <RadioGroup
          value={field.value ?? ""}
          disabled={field.disabled}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          onValueChange={(value) => field.onChange(String(value ?? ""))}
          className={cn(
            "flex gap-2.5",
            orientation === "horizontal" ? "flex-row flex-wrap" : "flex-col",
            listClassName,
          )}
        >
          {options.map((opt) => {
            const itemId = `${id}-${opt.value}`;
            return (
              <div key={opt.value} className="flex items-center gap-2">
                <RadioGroupItem
                  id={itemId}
                  value={opt.value}
                  disabled={field.disabled || opt.disabled}
                />
                <Label htmlFor={itemId} className="cursor-pointer font-normal">
                  {opt.label}
                </Label>
              </div>
            );
          })}
        </RadioGroup>
      )}
    </ReFieldShell>
  );
}
