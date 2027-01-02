"use client";

import * as React from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReInputOTPProps extends ReFormFieldProps {
  /** Pattern of groups separated by "-" (e.g. "xxx-xxx" or "xxxxxx"). */
  pattern?: string;
}

export function ReInputOTP({
  className,
  name,
  label,
  description,
  required,
  disabled,
  pattern = "xxx-xxx",
}: ReInputOTPProps) {
  const groups = pattern.split("-").filter(Boolean);
  const maxLength = groups.reduce((acc, g) => acc + g.length, 0);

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
        <InputOTP
          id={id}
          maxLength={maxLength}
          disabled={field.disabled}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          value={field.value ?? ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
        >
          {groups.map((group, groupIdx) => {
            const offset = groups
              .slice(0, groupIdx)
              .reduce((acc, g) => acc + g.length, 0);
            return (
              <React.Fragment key={`otp-group-${groupIdx}`}>
                <InputOTPGroup>
                  {Array.from({ length: group.length }).map((_, slotIdx) => {
                    const index = offset + slotIdx;
                    return (
                      <InputOTPSlot key={`otp-slot-${index}`} index={index} />
                    );
                  })}
                </InputOTPGroup>
                {groupIdx < groups.length - 1 && <InputOTPSeparator />}
              </React.Fragment>
            );
          })}
        </InputOTP>
      )}
    </ReFieldShell>
  );
}
