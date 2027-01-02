"use client";

import { Eye, EyeOff } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface RePasswordProps
  extends Omit<
      React.ComponentProps<typeof Input>,
      "name" | "className" | "type"
    >,
    ReFormFieldProps {
  inputClassName?: string;
  showIcon?: React.ReactNode;
  hideIcon?: React.ReactNode;
}

export function RePassword({
  className,
  inputClassName,
  name,
  label,
  description,
  required,
  disabled,
  showIcon = <Eye className="size-4" aria-hidden="true" />,
  hideIcon = <EyeOff className="size-4" aria-hidden="true" />,
  ...props
}: RePasswordProps) {
  const [visible, setVisible] = React.useState(false);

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
        <div className="relative flex items-center">
          <Input
            id={id}
            type={visible ? "text" : "password"}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            className={cn("reform-element pr-10", inputClassName)}
            {...props}
            name={field.name}
            ref={field.ref}
            disabled={field.disabled}
            onBlur={field.onBlur}
            value={field.value ?? ""}
            onChange={(e) => field.onChange(e.target.value)}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={field.disabled}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible((prev) => !prev)}
            className="text-muted-foreground hover:text-foreground absolute right-1 size-7"
          >
            {visible ? hideIcon : showIcon}
          </Button>
        </div>
      )}
    </ReFieldShell>
  );
}
