<a href="https://goker.dev">
  <img align="right" src="./assets/logo-animation.svg" width="44" alt="goker" />
</a>

[![License: MIT](https://img.shields.io/badge/license-MIT-111113.svg)](https://github.com/gokerDEV/ui)
[![shadcn Registry: @goker](https://img.shields.io/badge/shadcn%20registry-@goker-111113.svg)](https://ui.goker.dev/r/registry.json)
[![Series: The Return of the Living Dead](https://img.shields.io/badge/series-living%20dead-111113.svg)](https://goker.me/the-return-of-the-living-dead)

# ui.goker.dev (`@goker`)

Official **`@goker`** `shadcn/ui` community registry and showcase hub — hosting zero-dependency Web Components, **ReForm v2** (`@goker/re-form`), **Dev Version** (`@goker/dev-version`), and **"The Return of the Living Dead"** components for **shadcn/ui**, **Base UI**, **coss ui**, and **React Spectrum 2**.

**[Browse Registry Hub →](https://ui.goker.dev)**

---

## Install Components

Listed in the official [`shadcn/ui` registry directory](https://github.com/shadcn-ui/ui/pull/13517) as **`@goker`**:

```bash
# Official @goker shorthand (shadcn/ui & Base UI)
bunx shadcn@latest add @goker/re-form
bunx shadcn@latest add @goker/re-form-all
bunx shadcn@latest add @goker/dev-version
bunx shadcn@latest add @goker/f4-player
bunx shadcn@latest add @goker/canvas-resize
bunx shadcn@latest add @goker/droparea
bunx shadcn@latest add @goker/flipclock
bunx shadcn@latest add @goker/donateme
bunx shadcn@latest add @goker/blackboard

# Direct URLs (coss ui & React Spectrum 2 adapters)
bunx shadcn@latest add https://ui.goker.dev/r/coss/re-form.json
bunx shadcn@latest add https://ui.goker.dev/r/coss/dev-version.json
bunx shadcn@latest add https://ui.goker.dev/r/spectrum/dev-version.json
```

## Development (Powered by Bun)

```bash
bun run sync        # Sync r/*.json from local sibling repos (../f4player/r/, etc.)
bun run sync:remote # Sync r/*.json from GitHub raw URLs (used in CI)
bun run dev         # Serve hub + /r/*.json locally at http://localhost:3100
bun run build       # Build static dist/ with CNAME + r/ for GitHub Pages
```

## Adding a New Resurrected Project

1. Generate `r/{coss,shadcn,spectrum}/<id>.json` in the project repository.
2. Mark `"status": "live"` (or add an entry) in `projects.json`.
3. Run `bun run sync` and push — GitHub Actions deploys `ui.goker.dev`.

---

This is part of my ["The Return of the Living Dead"](https://goker.me/the-return-of-the-living-dead) project — returning 10+ year-old projects back to life with vibecoding (Gemini).

If you love free and open source software, [support me on GitHub](https://github.com/sponsors/gokerDEV).

---
<p>
  <a href="https://goker.dev">
    <img src="./assets/logo.svg" height="28" alt="goker" align="right" />
  </a>
</p>
