"use client";

import type * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReCheckboxGroupOption {
  label: React.ReactNode;
  value: string;
  disabled?: boolean;
}

export interface ReCheckboxGroupProps extends ReFormFieldProps {
  options: ReCheckboxGroupOption[];
  orientation?: "vertical" | "horizontal";
  listClassName?: string;
}

/**
 * Single-Controller multi-checkbox array field (avoids N field subscriptions).
 */
export function ReCheckboxGroup({
  className,
  listClassName,
  name,
  label,
  description,
  required,
  disabled,
  options,
  orientation = "vertical",
}: ReCheckboxGroupProps) {
  return (
    <ReFieldShell
      name={name}
      label={label}
      description={description}
      required={required}
      disabled={disabled}
      className={className}
    >
      {({ field, id, describedBy, invalid }) => {
        const currentValues: string[] = Array.isArray(field.value)
          ? field.value.map(String)
          : [];

        return (
          <div
            role="group"
            aria-invalid={invalid}
            aria-describedby={describedBy}
            className={cn(
              "flex gap-2.5",
              orientation === "horizontal" ? "flex-row flex-wrap" : "flex-col",
              listClassName,
            )}
          >
            {options.map((opt) => {
              const itemId = `${id}-${opt.value}`;
              const checked = currentValues.includes(opt.value);
              return (
                <div key={opt.value} className="flex items-center gap-2">
                  <Checkbox
                    id={itemId}
                    disabled={field.disabled || opt.disabled}
                    checked={checked}
                    onCheckedChange={(nextChecked) => {
                      const isOn = Boolean(nextChecked);
                      const nextValues = isOn
                        ? Array.from(new Set([...currentValues, opt.value]))
                        : currentValues.filter((v) => v !== opt.value);
                      field.onChange(nextValues);
                    }}
                  />
                  <Label
                    htmlFor={itemId}
                    className="cursor-pointer font-normal"
                  >
                    {opt.label}
                  </Label>
                </div>
              );
            })}
          </div>
        );
      }}
    </ReFieldShell>
  );
}
