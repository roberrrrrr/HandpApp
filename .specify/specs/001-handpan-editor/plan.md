# Implementation Plan: Handpan Score Editor

**Branch**: `001-handpan-editor` | **Date**: 2026-08-13 | **Spec**: [001-handpan-editor/spec.md](spec.md)

**Input**: Feature specification from `/specs/001-handpan-editor/spec.md`

## Summary

Build a single-page web editor that renders Handpan music on a single-line VexFlow stave with proportional rhythmic spacing, a polar-coordinate Handpan SVG diagram for input, a toolbar for hand/duration/strike-type selection, and Zustand-backed global state. v1 scope is notation viewing + entry + editing; audio playback is explicitly out of scope. The project starts empty (no existing source) and is scaffolded in Phase 1 with a typed domain model and a seeded example score.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`, `noImplicitAny`, `strictNullChecks`)

**Primary Dependencies**:
- Runtime: React 19, Zustand 5 (ESM selector store)
- Build: Vite (SWC plugin `@vitejs/plugin-react-swc`)
- Notation: `vexflow` v5 (ESM; `new Stave(x,y,w,{ numLines })`, `Formatter.FormatAndDraw`, `Annotation`; styling via context `setFillStyle`/`setStrokeStyle`)
- Styling: Tailwind CSS 3 + PostCSS
- Icons: `lucide-react`
- Dev/testing: Vitest + React Testing Library + Happy DOM; ESLint + Prettier

**Storage**: In-memory Zustand store for v1 (single source of truth). A default example `Score` is seeded at startup. Persistence to `localStorage` is a future phase; not required for Phase 1.

**Testing**: Vitest unit tests for pure `core/math` helpers and the `core/vexflow` adapter mapping (no React). React Testing Library for component smoke tests (VexFlow rendering verified by checking the produced SVG/canvas DOM nodes exist). `tsc --noEmit` and ESLint are validation gates.

**Target Platform**: Desktop-class modern browsers (Chromium/Edge/Firefox). Bundled by Vite dev server for development.

**Project Type**: Single web application (frontend-only).

**Performance Goals**: Score re-render after a single-note edit under 100ms for scores up to 50 measures; the `core/vexflow` adapter rebuilds the stave from state deterministically.

**Constraints**:
- No `any` anywhere (`strict: true` + lint rule `@typescript-eslint/no-explicit-any` as error).
- `core/` MUST NOT import React (domain logic isolation).
- VexFlow container cleared (`innerHTML = ''`) before every render (deterministic rendering).
- Single-line stave: `new Stave({ numLines: 1 })`.

**Scale/Scope**: v1 targets a single instrument (Kurtd D Kurd 9) with 9 zones, scores up to ~50 measures, and in-memory state.

## Constitution Check

GATE: Must pass before Phase 1 scaffolding. Re-check after Phase 1 design.

- **Principle II (Type Safety)**: Gate — `tsconfig` has `strict: true`; ESLint forbids `any`. ✅ enforced at scaffold.
- **Principle III (Domain Logic Isolation)**: Gate — `core/vexflow` and `core/math` import no React; only `components/editor` and `components/handpan` import VexFlow/React. ✅ verified by lint import-boundary rule.
- **Principle IV (Deterministic Rendering)**: Gate — VexFlow renderer clears container before each render. ✅ implemented in the editor component.
- **Principle V (Single-Line Stave)**: Gate — stave created with `numLines: 1`. ✅ in adapter.

## Project Structure

### Documentation (this feature)

```text
.specify/specs/001-handpan-editor/
├── spec.md              # /speckit.specify output
├── plan.md              # /speckit.plan output (this file)
├── research.md          # research.md  (Phase 0)
├── quickstart.md        # quickstart.md (Phase 1)
├── tasks.md             # /speckit.tasks output
```

### Source Code (repository root)

```text
handpan-editor/
├── public/              # static assets (favicon)
├── src/
│   ├── assets/          # global styles, index.css
│   ├── types/
│   │   ├── handpan.ts   # HandpanConfig, HandpanNoteZone
│   │   └── score.ts     # HandType, DurationType, ScoreNote, Measure, Score
│   ├── core/
│   │   ├── math/        # polar geometry (angle -> x,y)
│   │   │   └── coordinates.ts
│   │   └── vexflow/     # data-model -> VexFlow adapter
│   │       └── score-adapter.ts
│   ├── store/
│   │   └── useScoreStore.ts
│   ├── components/
│   │   ├── handpan/     # HandpanDiagram.tsx
│   │   ├── editor/      # HandpanScore.tsx (VexFlow canvas)
│   │   ├── toolbar/     # Toolbar.tsx
│   │   └── layout/      # Header.tsx, AppLayout.tsx
│   ├── lib/             # default config (Kurtd D Kurd 9)
│   │   └── default-handpan.ts
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   ├── unit/core/math/coordinates.test.ts
│   └── unit/core/vexflow/score-adapter.test.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── .eslintrc.json
```

**Structure Decision**: Single React/Vite project at the repository root (no monorepo split; frontend is the only artifact for v1). `core/` is pure logic with no React dependency; `components/` consumes it. `lib/` holds the immutable default Handpan tuning so the store can seed a meaningful example score in Phase 1.

## Phased Approach

- **Phase 1 — Setup & Infrastructure**: Scaffold Vite+SWC+TypeScript+Tailwind; create folder layout; define `types/`; implement `core/math`; create Zustand store with a seeded example score; create `App.tsx` shell. Validation: `tsc --noEmit`, ESLint, Vitest math tests pass.
- **Phase 2 — VexFlow single-line stave renderer**: Implement `core/vexflow/score-adapter.ts` (data → stave with hand/side mapping and annotations) and `components/editor/HandpanScore.tsx` (deterministic container clearing). Deliverable: a hard-coded example renders R-notes above / L-notes below.
- **Phase 3 — Handpan SVG diagram**: Implement `core/math` trig positioning + `components/handpan/HandpanDiagram.tsx`; wire click → add note through the store.
- **Phase 4 — Toolbar & real-time editing**: Implement `Toolbar.tsx`; selection of duration/hand/strike-type; add/delete notes; live re-render.
- **Phase 5 — Polish & cross-cutting**: time-signature per measure, overfill handling, persistence option, responsive layout, component + adapter tests.

## Implementation Strategy

### MVP First (Phase 1 only for the infrastructure slice)

1. Complete Phase 1: scaffold, types, math, store, App shell.
2. **STOP and VALIDATE**: `tsc --noEmit` + ESLint + math unit tests green.
3. Proceed to Phase 2 (rendering) only after Phase 1 gates pass.

### Incremental Delivery

- Phase 1 → infrastructure foundation → Phase 2 (view) → Phase 3 (input) → Phase 4 (edit) → Phase 5 (polish).

## Notes

- `core/math` is pure and testable in isolation (no DOM), which satisfies the testability goal early.
- The default Handpan tuning lives in `lib/default-handpan.ts` so Phase 1 can seed a real, readable example score immediately.
- VexFlow is a heavy dep; we import only the ES modules we need (`Stave`, `Formatter`, `Voix`/`Voice`, `StaffSymbol`/`clef` minimal) to keep bundle lean in Phase 2.
