<a href="https://goker.dev">
  <img align="right" src="./assets/logo-animation.svg" width="44" alt="goker" />
</a>

[![License: MIT](https://img.shields.io/badge/license-MIT-111113.svg)](https://github.com/gokerDEV/ui)
[![Registry: shadcn CLI](https://img.shields.io/badge/registry-shadcn%20CLI-111113.svg)](https://ui.goker.dev/r/registry.json)
[![Series: The Return of the Living Dead](https://img.shields.io/badge/series-living%20dead-111113.svg)](https://goker.me/the-return-of-the-living-dead)

# ui.goker.dev

Central static UI registry and showcase hub for **"The Return of the Living Dead"** open-source resurrection series — hosting zero-bloat copy-paste components for **coss ui**, **shadcn/ui**, and **React Spectrum 2**.

**[Browse Registry Hub →](https://ui.goker.dev)**

---

## Install Components

```bash
# f4Player — coss ui (Base UI + Tailwind CSS)
bunx shadcn@latest add https://ui.goker.dev/r/coss/f4-player.json

# f4Player — shadcn/ui (Base UI + Tailwind CSS)
bunx shadcn@latest add https://ui.goker.dev/r/shadcn/f4-player.json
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
