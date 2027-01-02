"use client";

import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import * as React from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { ReFieldShell, type ReFormFieldProps } from "./re-field-shell";

export interface ReComboboxOption {
  label: string;
  value: string;
  keywords?: string;
  disabled?: boolean;
}

export interface ReComboboxProps extends ReFormFieldProps {
  options: ReComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  clearable?: boolean;
  triggerClassName?: string;
}

/**
 * Base UI & Radix UI compatible searchable Combobox.
 * Uses PopoverTrigger directly as a native button (no Radix-only `asChild`)
 * and zero `cmdk` dependency, so it works seamlessly across all shadcn themes.
 */
export function ReCombobox({
  className,
  triggerClassName,
  name,
  label,
  description,
  required,
  disabled,
  options,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  emptyMessage = "No matching options.",
  clearable = false,
}: ReComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.keywords?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query]);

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
        const selected = options.find((opt) => opt.value === field.value);

        return (
          <Popover
            open={open}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen);
              if (!nextOpen) setQuery("");
            }}
          >
            <PopoverTrigger
              id={id}
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              disabled={field.disabled}
              className={cn(
                "border-input bg-background text-foreground ring-offset-background focus-visible:ring-ring aria-invalid:border-destructive flex h-9 w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm shadow-xs transition-colors outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50",
                !selected && "text-muted-foreground",
                triggerClassName,
              )}
            >
              <span className="truncate">
                {selected ? selected.label : placeholder}
              </span>
              <span className="flex shrink-0 items-center gap-1">
                {clearable && selected && !field.disabled && (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label="Clear selection"
                    onClick={(e) => {
                      e.stopPropagation();
                      field.onChange("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        field.onChange("");
                      }
                    }}
                    className="hover:bg-muted rounded p-0.5"
                  >
                    <X className="size-3.5 opacity-60" />
                  </span>
                )}
                <ChevronsUpDown className="size-4 opacity-50" />
              </span>
            </PopoverTrigger>

            <PopoverContent align="start" className="w-72 p-2">
              <div className="border-border mb-1.5 flex items-center gap-2 border-b pb-1.5">
                <Search className="text-muted-foreground size-3.5 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
                />
              </div>

              <div
                role="listbox"
                className="max-h-56 overflow-y-auto py-0.5"
              >
                {filtered.length === 0 ? (
                  <div className="text-muted-foreground py-4 text-center text-xs">
                    {emptyMessage}
                  </div>
                ) : (
                  filtered.map((opt) => {
                    const isSelected = opt.value === field.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={opt.disabled}
                        onClick={() => {
                          field.onChange(opt.value);
                          setOpen(false);
                          setQuery("");
                        }}
                        className={cn(
                          "hover:bg-accent hover:text-accent-foreground flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-50",
                          isSelected && "bg-accent/60 font-medium",
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        <Check
                          className={cn(
                            "size-4 shrink-0",
                            isSelected ? "opacity-100" : "opacity-0",
                          )}
                        />
                      </button>
                    );
                  })
                )}
              </div>
            </PopoverContent>
          </Popover>
        );
      }}
    </ReFieldShell>
  );
}
