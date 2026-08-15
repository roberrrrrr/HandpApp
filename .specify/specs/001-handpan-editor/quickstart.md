# Quickstart — Handpan Score Editor

## Prerequisites

- Node.js >= 22
- npm 10+

## Spec-Driven Development (Spec Kit)

This project is scaffolded with **Spec Kit** (CLI `specify`). SDD artifacts live
under `.specify/`:

```text
.specify/
  specs/001-handpan-editor/
    spec.md                  # WHAT / WHY (stakeholder-facing; US1-US3, 10 scenarios)
    plan.md                  # technical plan + structure
    tasks.md                 # actionable task checklist (Phase 1-5)
    quickstart.md            # this file
    checklists/requirements.md
  memory/constitution.md     # project principles
  templates/                 # spec / plan / tasks / checklist templates
  workflows/speckit/workflow.yml
.speckit/commands/           # speckit.* command prompts (generic agent)
```

Drive the phases with the Spec Kit commands in `.speckit/commands/`
(constitution -> specify -> plan -> tasks -> implement -> archive).

## Get going

```sh
npm install   # install deps
npm run dev   # Vite dev server (http://localhost:5173)
```

The dev server serves the React + SWC app. It is **not** used by the automated
validation harness (see "Validation gates" below).

## Validation gates (run after every phase)

```sh
npm run typecheck   # tsc --noEmit (strict, noUncheckedIndexedAccess, verbatimModuleSyntax, @/ alias)
npm run lint        # eslint src tests  (flat config; core/ must not import react/zustand)
npm test            # vitest run
```

Status: **70 tests across 8 files, all green.**

## TDD discipline

Tests live next to the code they cover (`tests/unit/...` mirrors `src/`). New
behaviour is driven by a failing test first (RED), then the minimum implementation
(GREEN), then refactor. When reading multiple Zustand slices, always wrap the
selector in `useShallow` from `zustand/shallow` — a plain
`useScoreStore((s) => ({ ... }))` returns a new object every render and triggers
an infinite `Maximum update depth exceeded` loop.

## Project status (all phases green)

- **Phase 1 Setup**: Vite + React 19 + TS 6 + SWC, Tailwind 3, Zustand 5, ESLint
  flat + Prettier, typed domain model, pure math + beats helpers, seeded store,
  app shell.
- **Phase 2 US1**: single-line VexFlow stave; R above / L below / BOTH neutral;
  adapter + SVG render tests.
- **Phase 3 US2**: HandpanDiagram (trig zonal layout); click -> addNote -> stave
  live re-render.
- **Phase 4 US3**: Toolbar (duration/hand/strike selectors, last-measure note
  list, hand toggle, delete) bound to the store.
- **Phase 5**: remaining-beats / overfill indicator + beats math; per-measure
  time-signature editing; component RTL tests (HandpanScore + HandpanDiagram);
  README + quickstart refresh; end-to-end gate validation.

## Project layout (final)

```text
src/
  assets/index.css            # Tailwind base directives
  main.tsx                    # React 19 root + StrictMode
  App.tsx                     # Header / Toolbar / HandpanDiagram / HandpanScore
  types/
    handpan.ts                # HandpanNoteZone, HandpanConfig
    score.ts                  # HandType, DurationType, StrikeMode, ScoreNote, Measure, Score
  core/math/
    coordinates.ts            # pure polar->Cartesian
    handpan-geometry.ts       # trig zonal layout (Ding at center)
    beats.ts                  # pure measure beat accounting (T028)
  core/vexflow/
    score-adapter.ts          # Score -> VexFlow stave/notes
  lib/
    default-handpan.ts        # Kurtd D Kurd 9 tuning
    default-score.ts          # seeded example score + buildNote
  store/useScoreStore.ts      # Zustand global state (single source of truth)
  components/
    layout/Header.tsx
    editor/HandpanScore.tsx   # single-line stave + remaining-beats indicator
    handpan/HandpanDiagram.tsx
    toolbar/Toolbar.tsx       # US3 editing surface incl. time-signature select (T029)
tests/unit/                   # mirrors src/ (math, beats, vexflow, store, components)
```

## Stack (decisions)

- React 19.2 + react-dom 19 + `@types/react@19` (React 19 ships without bundled types).
- TypeScript 6 (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`).
- Vite + `@vitejs/plugin-react-swc` (SWC compiler).
- Tailwind CSS 3 (classic `tailwind.config.cjs` / `postcss.config.cjs`).
- Zustand 5 (ESM `create`).
- ESLint 9 flat config + Prettier.
- VexFlow 5 (ESM; loaded in the adapter; SVG asserted by element count/placement).
- Vitest 4 + happy-dom + React Testing Library 16.
