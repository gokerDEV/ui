"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import * as React from "react";
import {
  Controller,
  type DefaultValues,
  type FieldValues,
  FormProvider,
  type Mode,
  type Resolver,
  type UseFormReturn,
  useForm,
  useFormContext,
  useFormState,
  useWatch,
} from "react-hook-form";
import type { ZodType } from "zod";
import { mapFormError } from "@/lib/re-form-error";
import { cn } from "@/lib/utils";

/**
 * ReForm v2 (coss ui / Base UI / Tailwind CSS self-contained bundle)
 * Zero @radix-ui dependencies; adapts automatically to any CSS theme tokens.
 */

export interface ReFormFieldProps {
  name: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export type ReFormSubmitHandler<TFieldValues extends FieldValues> = (
  data: TFieldValues,
  form: UseFormReturn<TFieldValues>,
) => Promise<boolean | void> | boolean | void;

export interface ReFormProps<TFieldValues extends FieldValues> {
  schema: ZodType<TFieldValues>;
  onSubmit?: ReFormSubmitHandler<TFieldValues>;
  onChange?: (data: Partial<TFieldValues>) => void;
  defaultValues?: DefaultValues<TFieldValues>;
  values?: TFieldValues;
  resetOnSuccess?: boolean;
  disabled?: boolean;
  mode?: Mode;
  reValidateMode?: "onBlur" | "onChange" | "onSubmit";
  autoComplete?: "on" | "off";
  noValidate?: boolean;
  formRef?: React.RefObject<UseFormReturn<TFieldValues> | null>;
  className?: string;
  children?: React.ReactNode;
}

const INPUT_BASE =
  "border-input bg-background text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40 aria-invalid:border-destructive aria-invalid:ring-destructive/20 flex w-full rounded-lg border px-3 py-2 text-sm shadow-xs transition-colors outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50";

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
    if (formRef) formRef.current = form;
  }, [form, formRef]);

  React.useEffect(() => {
    if (!onChange) return;
    const sub = form.watch((w) => onChange(w as Partial<TFieldValues>));
    return () => sub.unsubscribe();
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
        className={cn("reform-form flex flex-col gap-4", className)}
      >
        {children}
      </form>
    </FormProvider>
  );
}

export function ReWatch<TValue = unknown>({
  name,
  children,
}: {
  name: string;
  children: (value: TValue) => React.ReactNode;
}) {
  const { control } = useFormContext();
  const value = useWatch({ control, name }) as TValue;
  return <>{children(value)}</>;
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
}: Omit<React.ComponentProps<"input">, "name"> &
  ReFormFieldProps & { inputClassName?: string }) {
  const { control } = useFormContext();
  const id = React.useId();

  return (
    <Controller
      control={control}
      name={name}
      disabled={disabled}
      render={({ field, fieldState }) => {
        const err = fieldState.error?.message;
        return (
          <div className={cn("grid gap-1.5", className)}>
            {label && (
              <label
                htmlFor={id}
                className={cn(
                  "text-sm font-medium leading-none",
                  err && "text-destructive",
                )}
              >
                {label}
                {required && <span className="text-destructive ml-0.5">*</span>}
              </label>
            )}
            <input
              id={id}
              type={type}
              aria-invalid={Boolean(err)}
              className={cn(INPUT_BASE, "h-9", inputClassName)}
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
                  field.onChange(
                    e.target.value === "" ? undefined : Number(e.target.value),
                  );
                } else {
                  field.onChange(e.target.value);
                }
              }}
            />
            {description && (
              <p className="text-muted-foreground text-xs">{description}</p>
            )}
            {err && (
              <p role="alert" className="text-destructive text-xs font-medium">
                {String(err)}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}

export function RePassword({
  className,
  inputClassName,
  name,
  label,
  description,
  required,
  disabled,
  ...props
}: Omit<React.ComponentProps<"input">, "name" | "type"> &
  ReFormFieldProps & { inputClassName?: string }) {
  const { control } = useFormContext();
  const id = React.useId();
  const [visible, setVisible] = React.useState(false);

  return (
    <Controller
      control={control}
      name={name}
      disabled={disabled}
      render={({ field, fieldState }) => {
        const err = fieldState.error?.message;
        return (
          <div className={cn("grid gap-1.5", className)}>
            {label && (
              <label
                htmlFor={id}
                className={cn(
                  "text-sm font-medium leading-none",
                  err && "text-destructive",
                )}
              >
                {label}
                {required && <span className="text-destructive ml-0.5">*</span>}
              </label>
            )}
            <div className="relative flex items-center">
              <input
                id={id}
                type={visible ? "text" : "password"}
                aria-invalid={Boolean(err)}
                className={cn(INPUT_BASE, "h-9 pr-9", inputClassName)}
                {...props}
                name={field.name}
                ref={field.ref}
                disabled={field.disabled}
                onBlur={field.onBlur}
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value)}
              />
              <button
                type="button"
                disabled={field.disabled}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
                onClick={() => setVisible((v) => !v)}
                className="text-muted-foreground hover:text-foreground absolute right-2 inline-flex size-6 items-center justify-center rounded"
              >
                {visible ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {description && (
              <p className="text-muted-foreground text-xs">{description}</p>
            )}
            {err && (
              <p role="alert" className="text-destructive text-xs font-medium">
                {String(err)}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}

export function ReTextarea({
  className,
  textareaClassName,
  name,
  label,
  description,
  required,
  disabled,
  ...props
}: Omit<React.ComponentProps<"textarea">, "name"> &
  ReFormFieldProps & { textareaClassName?: string }) {
  const { control } = useFormContext();
  const id = React.useId();

  return (
    <Controller
      control={control}
      name={name}
      disabled={disabled}
      render={({ field, fieldState }) => {
        const err = fieldState.error?.message;
        return (
          <div className={cn("grid gap-1.5", className)}>
            {label && (
              <label
                htmlFor={id}
                className={cn(
                  "text-sm font-medium leading-none",
                  err && "text-destructive",
                )}
              >
                {label}
                {required && <span className="text-destructive ml-0.5">*</span>}
              </label>
            )}
            <textarea
              id={id}
              aria-invalid={Boolean(err)}
              className={cn(INPUT_BASE, "min-h-20 resize-y", textareaClassName)}
              {...props}
              name={field.name}
              ref={field.ref}
              disabled={field.disabled}
              onBlur={field.onBlur}
              value={field.value ?? ""}
              onChange={(e) => field.onChange(e.target.value)}
            />
            {description && (
              <p className="text-muted-foreground text-xs">{description}</p>
            )}
            {err && (
              <p role="alert" className="text-destructive text-xs font-medium">
                {String(err)}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}

export function ReSelect({
  className,
  name,
  label,
  description,
  required,
  disabled,
  placeholder = "Select...",
  options,
}: ReFormFieldProps & {
  placeholder?: string;
  options: Array<{ label: string; value: string; disabled?: boolean }>;
}) {
  const { control } = useFormContext();
  const id = React.useId();

  return (
    <Controller
      control={control}
      name={name}
      disabled={disabled}
      render={({ field, fieldState }) => {
        const err = fieldState.error?.message;
        return (
          <div className={cn("grid gap-1.5", className)}>
            {label && (
              <label
                htmlFor={id}
                className={cn(
                  "text-sm font-medium leading-none",
                  err && "text-destructive",
                )}
              >
                {label}
                {required && <span className="text-destructive ml-0.5">*</span>}
              </label>
            )}
            <select
              id={id}
              aria-invalid={Boolean(err)}
              disabled={field.disabled}
              value={field.value ?? ""}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value)}
              className={cn(INPUT_BASE, "h-9")}
            >
              <option value="" disabled>
                {placeholder}
              </option>
              {options.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                >
                  {opt.label}
                </option>
              ))}
            </select>
            {description && (
              <p className="text-muted-foreground text-xs">{description}</p>
            )}
            {err && (
              <p role="alert" className="text-destructive text-xs font-medium">
                {String(err)}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}

export function ReCheckbox({
  className,
  name,
  label,
  description,
  required,
  disabled,
}: ReFormFieldProps) {
  const { control } = useFormContext();
  const id = React.useId();

  return (
    <Controller
      control={control}
      name={name}
      disabled={disabled}
      render={({ field, fieldState }) => {
        const err = fieldState.error?.message;
        return (
          <div className={cn("grid gap-1.5", className)}>
            <div className="flex items-start gap-2.5">
              <input
                id={id}
                type="checkbox"
                disabled={field.disabled}
                checked={Boolean(field.value)}
                onBlur={field.onBlur}
                onChange={(e) => field.onChange(e.target.checked)}
                className="accent-primary border-input mt-0.5 size-4 rounded"
              />
              <div className="grid gap-1 leading-none">
                {label && (
                  <label
                    htmlFor={id}
                    className={cn(
                      "cursor-pointer text-sm font-medium",
                      err && "text-destructive",
                    )}
                  >
                    {label}
                    {required && (
                      <span className="text-destructive ml-0.5">*</span>
                    )}
                  </label>
                )}
                {description && (
                  <p className="text-muted-foreground text-xs">{description}</p>
                )}
              </div>
            </div>
            {err && (
              <p role="alert" className="text-destructive text-xs font-medium">
                {String(err)}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}

export function ReSwitch({
  className,
  name,
  label,
  description,
  disabled,
}: ReFormFieldProps) {
  const { control } = useFormContext();
  const id = React.useId();

  return (
    <Controller
      control={control}
      name={name}
      disabled={disabled}
      render={({ field, fieldState }) => {
        const err = fieldState.error?.message;
        const checked = Boolean(field.value);
        return (
          <div className={cn("grid gap-1.5", className)}>
            <div className="border-input bg-background flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
              <div className="grid gap-0.5">
                {label && (
                  <label htmlFor={id} className="text-sm font-medium">
                    {label}
                  </label>
                )}
                {description && (
                  <p className="text-muted-foreground text-xs">{description}</p>
                )}
              </div>
              <button
                id={id}
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={field.disabled}
                onClick={() => field.onChange(!checked)}
                className={cn(
                  "focus-visible:ring-ring relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors outline-none focus-visible:ring-2 disabled:opacity-50",
                  checked ? "bg-primary" : "bg-input",
                )}
              >
                <span
                  className={cn(
                    "bg-background block size-4 rounded-full shadow-xs transition-transform",
                    checked ? "translate-x-4" : "translate-x-0.5",
                  )}
                />
              </button>
            </div>
            {err && (
              <p role="alert" className="text-destructive text-xs font-medium">
                {String(err)}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}

export function ReErrorArea({
  className,
  name = "root",
}: {
  className?: string;
  name?: string;
}) {
  const { control } = useFormContext();
  const { errors } = useFormState({ control, name });
  const raw = errors[name];
  const messages: string[] = [];

  if (raw && typeof raw === "object") {
    if ("message" in raw && typeof raw.message === "string" && raw.message) {
      messages.push(raw.message);
    } else if (name === "root") {
      for (const entry of Object.values(
        raw as Record<string, { message?: unknown }>,
      )) {
        if (entry && typeof entry.message === "string" && entry.message) {
          messages.push(entry.message);
        }
      }
    }
  }

  if (messages.length === 0) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        "border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-xs font-medium",
        className,
      )}
    >
      {messages.length === 1 ? (
        <p>{messages[0]}</p>
      ) : (
        <ul className="list-disc space-y-1 pl-4">
          {messages.map((m, i) => (
            <li key={`${m}-${i}`}>{m}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ReSubmit({
  className,
  disableWhenPristine = false,
  disabled,
  children,
}: {
  className?: string;
  disableWhenPristine?: boolean;
  disabled?: boolean;
  children: React.ReactNode | ((isSubmitting: boolean) => React.ReactNode);
}) {
  const { control } = useFormContext();
  const { isSubmitting, isDirty, disabled: formDisabled } = useFormState({
    control,
  });
  const isDisabled =
    Boolean(disabled) ||
    Boolean(formDisabled) ||
    isSubmitting ||
    (disableWhenPristine && !isDirty);

  return (
    <button
      type="submit"
      disabled={isDisabled}
      aria-busy={isSubmitting}
      className={cn(
        "bg-primary text-primary-foreground focus-visible:ring-ring inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-lg px-4 text-sm font-medium transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      {typeof children === "function" ? children(isSubmitting) : children}
    </button>
  );
}
