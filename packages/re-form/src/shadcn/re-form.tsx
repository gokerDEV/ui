"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import {
  type DefaultValues,
  type FieldValues,
  FormProvider,
  type Mode,
  type Resolver,
  type UseFormReturn,
  useForm,
} from "react-hook-form";
import type { ZodType } from "zod";
import { mapFormError } from "@/lib/re-form-error";
import { cn } from "@/lib/utils";
import type { ReFormFieldProps } from "./re-field-shell";

export type ReFormSubmitHandler<TFieldValues extends FieldValues> = (
  data: TFieldValues,
  form: UseFormReturn<TFieldValues>,
) => Promise<boolean | void> | boolean | void;

export interface ReFormProps<TFieldValues extends FieldValues> {
  /** Zod schema (v3 or v4) validating the form payload. */
  schema: ZodType<TFieldValues>;
  onSubmit?: ReFormSubmitHandler<TFieldValues>;
  /** Fires on field changes via RHF subscription (without full-form re-renders). */
  onChange?: (data: Partial<TFieldValues>) => void;
  /** Initial form values (uncontrolled). */
  defaultValues?: DefaultValues<TFieldValues>;
  /** Reactive values for async edit forms — syncs form whenever data updates. */
  values?: TFieldValues;
  /** Reset form back to defaultValues when onSubmit resolves (or returns true). */
  resetOnSuccess?: boolean;
  /** Disables all controls inside the form while loading or saving. */
  disabled?: boolean;
  mode?: Mode;
  reValidateMode?: "onBlur" | "onChange" | "onSubmit";
  autoComplete?: "on" | "off";
  noValidate?: boolean;
  /** Optional ref to access the underlying React Hook Form instance imperatively. */
  formRef?: React.RefObject<UseFormReturn<TFieldValues> | null>;
  className?: string;
  children?: React.ReactNode;
}

export function ReForm<TFieldValues extends FieldValues>({
  className,
  schema,
  onSubmit,
  onChange,
  defaultValues,
  values,
  resetOnSuccess = false,
  disabled = false,
  mode = "onSubmit",
  reValidateMode = "onChange",
  autoComplete,
  noValidate = true,
  formRef,
  children,
}: ReFormProps<TFieldValues>) {
  const form = useForm<TFieldValues>({
    resolver: zodResolver(
      schema as Parameters<typeof zodResolver>[0],
    ) as unknown as Resolver<TFieldValues>,
    defaultValues,
    values,
    disabled,
    mode,
    reValidateMode,
  });

  React.useEffect(() => {
    if (formRef) {
      formRef.current = form;
    }
  }, [form, formRef]);

  React.useEffect(() => {
    if (!onChange) return;
    const subscription = form.watch((watchedValues) => {
      onChange(watchedValues as Partial<TFieldValues>);
    });
    return () => subscription.unsubscribe();
  }, [form, onChange]);

  const handleSubmit = async (data: TFieldValues) => {
    form.clearErrors("root");
    try {
      if (!onSubmit) return;
      const result = await onSubmit(data, form);
      if (result === true || (resetOnSuccess && result !== false)) {
        form.reset(values ?? defaultValues);
      }
    } catch (error) {
      mapFormError(error, form.setError);
    }
  };

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        autoComplete={autoComplete}
        noValidate={noValidate}
        data-slot="re-form"
        className={cn("reform-form flex flex-col gap-4", className)}
      >
        {children}
      </form>
    </FormProvider>
  );
}

export type { ReFormFieldProps };
