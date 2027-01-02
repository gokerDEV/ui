"use client";

import type * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReSelectOption {
  label: React.ReactNode;
  value: string;
  disabled?: boolean;
}

export interface ReSelectProps
  extends Omit<
      React.ComponentProps<typeof SelectTrigger>,
      "children" | "name" | "className"
    >,
    ReFormFieldProps {
  placeholder?: string;
  options: ReSelectOption[];
  triggerClassName?: string;
}

export function ReSelect({
  className,
  triggerClassName,
  name,
  label,
  description,
  required,
  disabled,
  placeholder = "Select...",
  options,
  ...props
}: ReSelectProps) {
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
        <Select
          value={field.value ?? ""}
          disabled={field.disabled}
          onValueChange={(value) => field.onChange(value ?? "")}
        >
          <SelectTrigger
            id={id}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            className={cn("w-full", triggerClassName)}
            {...props}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </ReFieldShell>
  );
}
