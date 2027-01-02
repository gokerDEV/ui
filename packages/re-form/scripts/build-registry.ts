#!/usr/bin/env bun
/**
 * Builds shadcn/ui (Base UI + Radix UI compatible) and coss ui registry JSON
 * items for ReForm v2 into packages/re-form/r/{shadcn,coss}/.
 *
 * Acyclic dependency graph — zero circular registryDependencies and zero
 * @radix-ui/* lock-in.
 */

import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const PKG_ROOT = resolve(import.meta.dir, "..");

async function readSrc(rel: string): Promise<string> {
  return Bun.file(resolve(PKG_ROOT, "src", rel)).text();
}

const errorLib = {
  path: "lib/re-form-error.ts",
  target: "lib/re-form-error.ts",
  type: "registry:lib",
  content: await readSrc("lib/re-form-error.ts"),
};

async function uiFile(filename: string) {
  return {
    path: `components/ui/${filename}`,
    target: `components/ui/${filename}`,
    type: "registry:ui",
    content: await readSrc(`shadcn/${filename}`),
  };
}

const coreFileNames = [
  "re-field-shell.tsx",
  "re-form.tsx",
  "re-watch.tsx",
  "re-error-area.tsx",
  "re-submit.tsx",
  "re-input.tsx",
  "re-textarea.tsx",
  "re-select.tsx",
  "re-checkbox.tsx",
  "re-switch.tsx",
];

const extendedMeta: Array<{
  name: string;
  file: string;
  title: string;
  description: string;
  deps: string[];
  regDeps: string[];
}> = [
  {
    name: "re-password",
    file: "re-password.tsx",
    title: "RePassword",
    description: "Accessible password field with visibility toggle for ReForm.",
    deps: ["lucide-react"],
    regDeps: ["input", "button"],
  },
  {
    name: "re-combobox",
    file: "re-combobox.tsx",
    title: "ReCombobox",
    description:
      "Searchable, clearable Combobox for ReForm compatible with both Base UI and Radix UI Popover.",
    deps: ["lucide-react"],
    regDeps: ["popover"],
  },
  {
    name: "re-checkbox-group",
    file: "re-checkbox-group.tsx",
    title: "ReCheckboxGroup",
    description: "Single-Controller multi-checkbox array field for ReForm.",
    deps: [],
    regDeps: ["checkbox", "label"],
  },
  {
    name: "re-radio-group",
    file: "re-radio-group.tsx",
    title: "ReRadioGroup",
    description: "Controlled RadioGroup field for ReForm (async edit safe).",
    deps: [],
    regDeps: ["radio-group", "label"],
  },
  {
    name: "re-slider",
    file: "re-slider.tsx",
    title: "ReSlider",
    description:
      "Controlled Slider field for ReForm supporting both scalar and range values across Base UI and Radix UI.",
    deps: [],
    regDeps: ["slider"],
  },
  {
    name: "re-input-otp",
    file: "re-input-otp.tsx",
    title: "ReInputOTP",
    description: "Pattern-driven OTP input field (e.g. xxx-xxx) for ReForm.",
    deps: [],
    regDeps: ["input-otp"],
  },
  {
    name: "re-input-group",
    file: "re-input-group.tsx",
    title: "ReInputGroup",
    description:
      "Grouped multi-field input container reading React Hook Form errors cleanly without DOM scraping.",
    deps: [],
    regDeps: ["label"],
  },
];

const coreFiles = [errorLib, ...(await Promise.all(coreFileNames.map(uiFile)))];
const extendedFiles = await Promise.all(extendedMeta.map((m) => uiFile(m.file)));

mkdirSync(resolve(PKG_ROOT, "r/shadcn"), { recursive: true });
mkdirSync(resolve(PKG_ROOT, "r/coss"), { recursive: true });

// 1. Core shadcn/Base-UI ReForm bundle (`@goker/re-form`)
const reFormShadcn = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "re-form",
  type: "registry:component",
  title: "ReForm v2 (Core)",
  description:
    "Composable Zod + React Hook Form primitives for rapid, validated admin & CRUD forms. Works with both Base UI and Radix UI themes, zero @radix-ui lock-in, and canonical Zod server error mapping.",
  author: "goker <https://goker.dev>",
  homepage: "https://ui.goker.dev",
  docs: "https://ui.goker.dev/re-form/llms.txt",
  dependencies: ["react-hook-form", "@hookform/resolvers", "zod"],
  registryDependencies: [
    "label",
    "button",
    "input",
    "textarea",
    "select",
    "checkbox",
    "switch",
  ],
  files: coreFiles,
};

await Bun.write(
  resolve(PKG_ROOT, "r/shadcn/re-form.json"),
  `${JSON.stringify(reFormShadcn, null, 2)}\n`,
);

// 2. Full shadcn/Base-UI ReForm bundle (`@goker/re-form-all`)
const reFormAllShadcn = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "re-form-all",
  type: "registry:component",
  title: "ReForm v2 (Full Admin Suite)",
  description:
    "Complete 15-component ReForm v2 suite for admin panels: core fields + RePassword, ReCombobox, ReCheckboxGroup, ReRadioGroup, ReSlider, ReInputOTP, ReInputGroup, and canonical Zod server error mapping.",
  author: "goker <https://goker.dev>",
  homepage: "https://ui.goker.dev",
  docs: "https://ui.goker.dev/re-form/llms.txt",
  dependencies: ["react-hook-form", "@hookform/resolvers", "zod", "lucide-react"],
  registryDependencies: [
    "label",
    "button",
    "input",
    "textarea",
    "select",
    "checkbox",
    "switch",
    "popover",
    "radio-group",
    "slider",
    "input-otp",
  ],
  files: [...coreFiles, ...extendedFiles],
};

await Bun.write(
  resolve(PKG_ROOT, "r/shadcn/re-form-all.json"),
  `${JSON.stringify(reFormAllShadcn, null, 2)}\n`,
);

// 3. Individual extended shadcn items (acyclic!)
for (let i = 0; i < extendedMeta.length; i++) {
  const meta = extendedMeta[i];
  const fileObj = extendedFiles[i];
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: meta.name,
    type: "registry:ui",
    title: `${meta.title} (ReForm v2)`,
    description: meta.description,
    author: "goker <https://goker.dev>",
    homepage: "https://ui.goker.dev",
    docs: "https://ui.goker.dev/re-form/llms.txt",
    dependencies: ["react-hook-form", ...meta.deps],
    registryDependencies: ["https://ui.goker.dev/r/re-form.json", ...meta.regDeps],
    files: [fileObj],
  };
  await Bun.write(
    resolve(PKG_ROOT, `r/shadcn/${meta.name}.json`),
    `${JSON.stringify(item, null, 2)}\n`,
  );
}

// 4. Self-contained coss ui / Base UI Tailwind bundle (`@goker/coss/re-form`)
const reFormCoss = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "re-form",
  type: "registry:component",
  title: "ReForm v2 (coss ui)",
  description:
    "Self-contained Zod + React Hook Form admin form suite styled with semantic Tailwind CSS tokens for coss ui / Base UI. Zero Radix dependencies.",
  author: "goker <https://goker.dev>",
  homepage: "https://ui.goker.dev",
  docs: "https://ui.goker.dev/re-form/llms.txt",
  dependencies: ["react-hook-form", "@hookform/resolvers", "zod", "lucide-react"],
  files: [
    errorLib,
    {
      path: "components/re-form.tsx",
      target: "components/re-form.tsx",
      type: "registry:component",
      content: await readSrc("coss/re-form-coss.tsx"),
    },
  ],
};

await Bun.write(
  resolve(PKG_ROOT, "r/coss/re-form.json"),
  `${JSON.stringify(reFormCoss, null, 2)}\n`,
);

console.log(
  `✓ Built ReForm v2 registry: re-form, re-form-all, ${extendedMeta.length} individual fields (shadcn), and coss/re-form.`,
);
