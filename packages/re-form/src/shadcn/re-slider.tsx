"use client";

import type * as React from "react";
import { Slider } from "@/components/ui/slider";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReSliderProps extends ReFormFieldProps {
  min?: number;
  max?: number;
  step?: number;
  /** Format displayed current value next to label (set false to hide). */
  formatValue?: ((value: number | number[]) => React.ReactNode) | false;
}

export function ReSlider({
  className,
  name,
  label,
  description,
  required,
  disabled,
  min = 0,
  max = 100,
  step = 1,
  formatValue = (v) => (Array.isArray(v) ? v.join(" – ") : String(v)),
}: ReSliderProps) {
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
        const isNumberScalar = typeof field.value === "number";
        const sliderValue = Array.isArray(field.value)
          ? field.value.map(Number)
          : [typeof field.value === "number" ? field.value : min];

        return (
          <div className="space-y-2">
            {formatValue !== false && (
              <div className="text-muted-foreground flex justify-end font-mono text-xs">
                {formatValue(isNumberScalar ? sliderValue[0] ?? min : sliderValue)}
              </div>
            )}
            <Slider
              id={id}
              min={min}
              max={max}
              step={step}
              disabled={field.disabled}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              value={sliderValue}
              onValueChange={(next: number | readonly number[]) => {
                const arr = Array.isArray(next) ? [...next] : [Number(next)];
                field.onChange(isNumberScalar ? (arr[0] ?? min) : arr);
              }}
            />
          </div>
        );
      }}
    </ReFieldShell>
  );
}
