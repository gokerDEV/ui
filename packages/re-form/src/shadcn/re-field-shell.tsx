"use client";

import * as React from "react";
import {
  Controller,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldValues,
  useFormContext,
} from "react-hook-form";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface ReFormFieldProps {
  /** Dot-separated field path matching your Zod schema (e.g. "email" or "profile.name"). */
  name: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

interface ReFieldShellProps extends ReFormFieldProps {
  /** Inline layout places the control beside the label (for checkboxes and switches). */
  layout?: "stack" | "inline";
  children: (ctx: {
    field: ControllerRenderProps<FieldValues, string>;
    fieldState: ControllerFieldState;
    id: string;
    describedBy: string | undefined;
    invalid: boolean;
  }) => React.ReactNode;
}

/**
 * Primitive-agnostic field wrapper — works identically with Base UI and Radix UI
 * without requiring `@radix-ui/react-slot` or legacy `form.tsx`.
 */
export function ReFieldShell({
  name,
  label,
  description,
  required,
  disabled,
  className,
  layout = "stack",
  children,
}: ReFieldShellProps) {
  const form = useFormContext();
  const baseId = React.useId();

  if (!form) {
    return (
      <div className="text-destructive text-xs">
        ReForm context not found for field &quot;{name}&quot;. Wrap it inside
        &lt;ReForm&gt;.
      </div>
    );
  }

  const fieldId = `${baseId}-field`;
  const descriptionId = `${baseId}-desc`;
  const messageId = `${baseId}-msg`;

  return (
    <Controller
      control={form.control}
      name={name}
      disabled={disabled}
      render={({ field, fieldState }) => {
        const errorMessage = fieldState.error?.message;
        const invalid = Boolean(errorMessage);
        const describedByParts: string[] = [];
        if (description) describedByParts.push(descriptionId);
        if (errorMessage) describedByParts.push(messageId);
        const describedBy =
          describedByParts.length > 0 ? describedByParts.join(" ") : undefined;

        const controlNode = children({
          field,
          fieldState,
          id: fieldId,
          describedBy,
          invalid,
        });

        if (layout === "inline") {
          return (
            <div data-slot="re-field" className={cn("grid gap-1.5", className)}>
              <div className="flex items-start gap-2.5">
                {controlNode}
                {(label || description) && (
                  <div className="grid gap-1 leading-none">
                    {label && (
                      <Label
                        htmlFor={fieldId}
                        className={cn(
                          "cursor-pointer",
                          invalid && "text-destructive",
                        )}
                      >
                        {label}
                        {required && (
                          <span
                            aria-hidden="true"
                            className="text-destructive ml-0.5"
                          >
                            *
                          </span>
                        )}
                      </Label>
                    )}
                    {description && (
                      <p
                        id={descriptionId}
                        className="text-muted-foreground text-xs leading-relaxed"
                      >
                        {description}
                      </p>
                    )}
                  </div>
                )}
              </div>
              {errorMessage && (
                <p
                  id={messageId}
                  role="alert"
                  className="reform-message text-destructive text-xs font-medium"
                >
                  {String(errorMessage)}
                </p>
              )}
            </div>
          );
        }

        return (
          <div data-slot="re-field" className={cn("grid gap-1.5", className)}>
            {label && (
              <Label
                htmlFor={fieldId}
                className={cn(invalid && "text-destructive")}
              >
                {label}
                {required && (
                  <span aria-hidden="true" className="text-destructive ml-0.5">
                    *
                  </span>
                )}
              </Label>
            )}
            {controlNode}
            {description && (
              <p
                id={descriptionId}
                className="text-muted-foreground text-xs leading-relaxed"
              >
                {description}
              </p>
            )}
            {errorMessage && (
              <p
                id={messageId}
                role="alert"
                className="reform-message text-destructive text-xs font-medium"
              >
                {String(errorMessage)}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}
