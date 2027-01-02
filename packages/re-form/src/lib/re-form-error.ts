import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ZodError, type ZodType, z } from "zod";

/**
 * Canonical single field issue — directly compatible with Zod `ZodIssue`
 * and NestJS + Zod validation pipe error payloads.
 */
export const reFormIssueSchema = z.object({
  path: z.union([z.array(z.union([z.string(), z.number()])), z.string()]),
  message: z.string().min(1),
  code: z.string().optional(),
});

export type ReFormIssue = z.infer<typeof reFormIssueSchema>;

const legacyValidationItemSchema = z.object({
  property: z.string().optional(),
  field: z.string().optional(),
  message: z.string().optional(),
  constraints: z.record(z.string(), z.unknown()).optional(),
  children: z.array(z.unknown()).optional(),
});

type LegacyValidationItem = z.infer<typeof legacyValidationItemSchema>;

/**
 * Canonical Zod schema for server-side form validation errors.
 *
 * Recommended backend response shape (NestJS + Zod / Next.js / Hono):
 * ```json
 * {
 *   "message": "Validation failed",
 *   "issues": [
 *     { "path": ["email"], "message": "Email is already registered" },
 *     { "path": ["profile", "age"], "message": "Must be at least 18" }
 *   ]
 * }
 * ```
 * Also supports `fieldErrors` (`z.flattenError(err).fieldErrors`) and legacy
 * `validations[]` (including nested `children`).
 */
export const reFormServerErrorSchema = z.object({
  message: z.string().optional(),
  code: z.string().optional(),
  issues: z.array(reFormIssueSchema).optional(),
  fieldErrors: z
    .record(z.string(), z.union([z.string(), z.array(z.string())]))
    .optional(),
  validations: z.array(legacyValidationItemSchema).optional(),
});

export type ReFormServerError = z.infer<typeof reFormServerErrorSchema>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizePath(path: string | Array<string | number>): string {
  if (typeof path === "string") return path.trim();
  return path.map(String).filter(Boolean).join(".");
}

function flattenLegacyValidations(
  items: LegacyValidationItem[],
  prefix = "",
): Array<{ path: string; message: string }> {
  const out: Array<{ path: string; message: string }> = [];
  for (const item of items) {
    const key = item.property ?? item.field ?? "";
    const fullPath = prefix && key ? `${prefix}.${key}` : key || prefix;

    if (item.constraints && isRecord(item.constraints)) {
      const first = Object.values(item.constraints).find(
        (v) => typeof v === "string" && v.length > 0,
      );
      if (typeof first === "string") {
        out.push({ path: fullPath, message: first });
      }
    } else if (item.message) {
      out.push({ path: fullPath, message: item.message });
    }

    if (Array.isArray(item.children) && item.children.length > 0) {
      const childParsed = z
        .array(legacyValidationItemSchema)
        .safeParse(item.children);
      if (childParsed.success) {
        out.push(...flattenLegacyValidations(childParsed.data, fullPath));
      }
    }
  }
  return out;
}

/**
 * Second-stage contract guard: validates a transformed form payload against
 * an Orval/backend Zod DTO schema before sending over BFF/API.
 */
export function parseContractDto<TDto>(
  schema: ZodType<TDto>,
  payload: unknown,
): TDto {
  return schema.parse(payload);
}

/**
 * Maps ZodError, canonical `reFormServerErrorSchema` payloads, or generic
 * Error values onto React Hook Form field errors and `root.server`.
 */
export function mapFormError<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
): boolean {
  if (error === null || error === undefined) {
    return false;
  }

  // 1. Direct ZodError (e.g., from parseContractDto or manual schema.parse)
  if (error instanceof ZodError) {
    for (const issue of error.issues) {
      const pathKey = normalizePath(
        issue.path.filter(
          (seg): seg is string | number =>
            typeof seg === "string" || typeof seg === "number",
        ),
      );
      if (pathKey) {
        setError(pathKey as Path<TFieldValues>, {
          type: "server",
          message: issue.message,
        });
      } else {
        setError("root.server" as Path<TFieldValues>, {
          type: "server",
          message: issue.message,
        });
      }
    }
    return true;
  }

  // 2. Unwrap common HTTP/fetch envelopes ({ data }, { response: { data } }, { error })
  let candidate: unknown = error;
  if (isRecord(candidate)) {
    if ("response" in candidate && isRecord(candidate.response) && "data" in candidate.response) {
      candidate = candidate.response.data;
    } else if ("data" in candidate && isRecord(candidate.data)) {
      candidate = candidate.data;
    } else if ("error" in candidate && isRecord(candidate.error)) {
      candidate = candidate.error;
    }
  }

  const parsed = reFormServerErrorSchema.safeParse(candidate);
  if (parsed.success) {
    const env = parsed.data;
    let mappedAnyField = false;

    if (env.issues && env.issues.length > 0) {
      for (const issue of env.issues) {
        const pathKey = normalizePath(issue.path);
        if (pathKey) {
          setError(pathKey as Path<TFieldValues>, {
            type: "server",
            message: issue.message,
          });
          mappedAnyField = true;
        } else {
          setError("root.server" as Path<TFieldValues>, {
            type: "server",
            message: issue.message,
          });
        }
      }
    }

    if (env.fieldErrors) {
      for (const [field, msgOrList] of Object.entries(env.fieldErrors)) {
        const msg = Array.isArray(msgOrList) ? msgOrList[0] : msgOrList;
        if (field && msg) {
          setError(field as Path<TFieldValues>, {
            type: "server",
            message: msg,
          });
          mappedAnyField = true;
        }
      }
    }

    if (env.validations && env.validations.length > 0) {
      for (const entry of flattenLegacyValidations(env.validations)) {
        if (entry.path) {
          setError(entry.path as Path<TFieldValues>, {
            type: "server",
            message: entry.message,
          });
          mappedAnyField = true;
        } else {
          setError("root.server" as Path<TFieldValues>, {
            type: "server",
            message: entry.message,
          });
        }
      }
    }

    if (!mappedAnyField) {
      const fallbackMsg =
        env.message ||
        (error instanceof Error ? error.message : "Unexpected error");
      setError("root.server" as Path<TFieldValues>, {
        type: "server",
        message: fallbackMsg,
      });
    }
    return true;
  }

  // 3. Standard Error or primitive fallback
  const message =
    error instanceof Error ? error.message : String(error || "Unexpected error");
  setError("root.server" as Path<TFieldValues>, {
    type: "server",
    message,
  });
  return true;
}

/** Backward-compatible alias for `mapFormError`. */
export const errorHandler = mapFormError;
