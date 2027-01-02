import { describe, expect, it } from "bun:test";
import { ZodError, z } from "zod";
import {
  mapFormError,
  parseContractDto,
  reFormServerErrorSchema,
} from "../src/lib/re-form-error";

type RecordedError = { field: string; message: string };

function createMockSetError() {
  const calls: RecordedError[] = [];
  const setError = ((field: string, err: { message?: string }) => {
    calls.push({ field, message: err.message ?? "" });
  }) as unknown as Parameters<typeof mapFormError>[1];
  return { calls, setError };
}

describe("reFormServerErrorSchema & mapFormError", () => {
  it("validates canonical NestJS + Zod issues payload", () => {
    const payload = {
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      issues: [
        { path: ["email"], message: "Email is already registered" },
        { path: ["profile", "age"], message: "Must be at least 18" },
      ],
    };

    expect(reFormServerErrorSchema.safeParse(payload).success).toBe(true);

    const { calls, setError } = createMockSetError();
    expect(mapFormError(payload, setError)).toBe(true);
    expect(calls).toEqual([
      { field: "email", message: "Email is already registered" },
      { field: "profile.age", message: "Must be at least 18" },
    ]);
  });

  it("maps flat fieldErrors payloads (z.flattenError)", () => {
    const { calls, setError } = createMockSetError();
    mapFormError(
      {
        data: {
          fieldErrors: {
            slug: ["Slug must be unique", "Secondary msg"],
            title: "Title is required",
          },
        },
      },
      setError,
    );
    expect(calls).toEqual([
      { field: "slug", message: "Slug must be unique" },
      { field: "title", message: "Title is required" },
    ]);
  });

  it("flattens legacy nested NestJS validations[] children recursively", () => {
    const { calls, setError } = createMockSetError();
    mapFormError(
      {
        message: "Bad Request",
        validations: [
          {
            property: "address",
            children: [
              {
                property: "city",
                constraints: { isNotEmpty: "City cannot be empty" },
              },
            ],
          },
        ],
      },
      setError,
    );
    expect(calls).toEqual([
      { field: "address.city", message: "City cannot be empty" },
    ]);
  });

  it("maps direct ZodError from parseContractDto", () => {
    const dtoSchema = z.object({
      title: z.string().min(3, "Too short"),
      price: z.number().positive("Must be > 0"),
    });

    const { calls, setError } = createMockSetError();
    try {
      parseContractDto(dtoSchema, { title: "ab", price: -5 });
    } catch (err) {
      expect(err).toBeInstanceOf(ZodError);
      mapFormError(err, setError);
    }

    expect(calls).toEqual([
      { field: "title", message: "Too short" },
      { field: "price", message: "Must be > 0" },
    ]);
  });

  it("falls back to root.server for generic Error and unknown values", () => {
    const { calls, setError } = createMockSetError();
    mapFormError(new Error("Service unavailable"), setError);
    expect(calls).toEqual([
      { field: "root.server", message: "Service unavailable" },
    ]);
  });

  it("returns false for null/undefined", () => {
    const { calls, setError } = createMockSetError();
    expect(mapFormError(null, setError)).toBe(false);
    expect(calls).toEqual([]);
  });
});

describe("generated ReForm v2 registry artifacts", () => {
  it("contains zero @radix-ui imports and zero circular registryDependencies", async () => {
    const files = [
      "r/shadcn/re-form.json",
      "r/shadcn/re-form-all.json",
      "r/coss/re-form.json",
    ];

    for (const rel of files) {
      const json = (await Bun.file(
        `${import.meta.dir}/../${rel}`,
      ).json()) as {
        name: string;
        registryDependencies?: string[];
        files: Array<{ path: string; content: string }>;
      };

      for (const f of json.files) {
        expect(f.content).not.toMatch(/from\s+["']@radix-ui\//);
        expect(f.content).not.toContain("innerHTML");
      }
      expect(json.registryDependencies ?? []).not.toContain(json.name);
    }
  });
});
