# Handpan Score Editor

A spec-driven, single-line-stave sheet-music editor for the Handpan, built with
React 19, TypeScript, Vite + SWC, Tailwind 3, Zustand 5, and VexFlow 5.

> Desktop web. No audio playback (out of scope for v1).

## Quick start

Requirements: Node >= 22.

```bash
npm install
npm run dev      # Vite dev server (not used by tests)
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server. |
| `npm run build` | Production build. |
| `npm run typecheck` | `tsc --noEmit` (strict, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `@/`→`./src/*`). |
| `npm run lint` | ESLint on `src` and `tests`. |
| `npm run format` | Prettier write on `src` and `tests`. |
| `npm test` | `vitest run` (happy-dom). |
| `npm run test:watch` | `vitest` watch mode. |

## Testing

- Unit tests: `tests/unit/...` mirror `src/...` (`core/math`, `core/vexflow`,
  `store`, `components`).
- Rendering: VexFlow SVG is asserted by element count/placement (not pixels);
  no dev server is required to validate rendering.
- Gate discipline: `typecheck` + `lint` + `test` must all be green before
  advancing to the next SDD phase.

## Project layout

```
src/
  assets/      # CSS / icons
  types/       # handpan.ts, score.ts (typed domain model)
  core/math/   # pure helpers (coordinates, beats, handpan-geometry) — no React/DOM
  core/vexflow/# score-adapter: Score -> VexFlow stave/notes
  lib/         # default-handpan.ts, default-score.ts (seeds)
  store/       # useScoreStore.ts (Zustand — single source of truth)
  components/  # editor/HandpanScore, handpan/HandpanDiagram, toolbar/Toolbar, layout/Header
tests/unit/    # mirrors src/
.specify/      # SDD artifacts (plan.md, spec.md, tasks.md, checklists, quickstart.md)
```

## Architecture notes

- **Container vs presentational boundary**: state lives in `src/store/`;
  rendering in `src/core/`; UI in `src/components/`.
- **Zustand selectors**: when reading multiple slices, always wrap the selector
  in `useShallow` from `zustand/shallow` — a plain `useScoreStore(s => ({...}))`
  returns a new object each render and triggers an infinite React update loop.
- **TDD**: tests sit next to the code they cover; new behaviour is driven by a
  failing test first (RED), then minimum implementation (GREEN), then refactor.

## SDD phases

1. Propuesta (`plan.md`) → 2. Spec (`spec.md`) → 3. Tasks (`tasks.md`) →
4. Apply (implement) → 5. Archive. See `.specify/specs/001-handpan-editor/`.
