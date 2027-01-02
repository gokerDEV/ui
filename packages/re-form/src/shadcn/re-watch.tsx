"use client";

import type * as React from "react";
import { useFormContext, useWatch } from "react-hook-form";

export interface ReWatchProps<TValue = unknown> {
  /** Field path to observe in isolation without re-rendering the entire form. */
  name: string;
  children: (value: TValue) => React.ReactNode;
}

export function ReWatch<TValue = unknown>({
  name,
  children,
}: ReWatchProps<TValue>) {
  const { control } = useFormContext();
  const value = useWatch({ control, name }) as TValue;
  return <>{children(value)}</>;
}
