# Tasks: Handpan Score Editor

**Input**: Design documents from `/specs/001-handpan-editor/`
**Prerequisites**: plan.md (required), spec.md (required)
**Tests**: Unit tests for core/math and core/vexflow included (Phase 1 validates math; rendering tests in Phase 2).
**Organization**: Tasks grouped by capability phase; Phase 1 is fully actionable, later phases are scaffolded.

## Format: `[ID] [P?] [Story] Description`

- **[P]** = parallelizable (different files, no dependencies)
- **[Story]** = maps to a user story from spec.md (US1/US2/US3)

## Path Conventions

Single project: `src/`, `tests/`, config at repository root (`C:/Users/Rober/develop/React/Handpan_definitivo`).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, typed domain model, pure math helpers, seeded store, and app shell. Blocks no user story by itself but is the foundation everything renders from.

**Checkpoint**: `tsc --noEmit` + ESLint + math unit tests pass; app shell renders in dev server.

- [x] T001 Initialize React+TypeScript project with Vite + SWC compiler; install React 19, react-dom, vite, @vitejs/plugin-react-swc, @types/react, @types/react-dom
- [x] T002 [P] Install dev/test dependencies: vitest, happy-dom, @testing-library/react, @testing-library/jest-dom, typescript-eslint, eslint@9 (flat config), prettier, eslint-config-prettier
- [x] T003 [P] Install runtime dependencies: zustand, tailwindcss@3, postcss, autoprefixer, lucide-react
- [x] T004 Configure `tsconfig.json` (strict:true, noUncheckedIndexedAccess, verbatimModuleSyntax, `@/` alias via `paths` with `./src/*` — no deprecated baseUrl)
- [x] T005 Configure `vite.config.ts` with SWC plugin + `@/` alias + Vitest (happy-dom) block
- [x] T006 [P] Configure Tailwind (`tailwind.config.cjs` + `postcss.config.cjs` + `src/assets/index.css`)
- [x] T007 [P] Configure ESLint (flat `eslint.config.mjs`) + Prettier + `.gitignore`
- [x] T008 Create project folder layout per plan (src/{assets,types,core/{math,vexflow},store,components/{handpan,editor,toolbar,layout},lib}, tests/unit/core/{math,vexflow})
- [x] T009 Define `src/types/handpan.ts` — `HandpanNoteZone`, `HandpanConfig`
- [x] T010 [P] Define `src/types/score.ts` — `HandType`, `DurationType`, `StrikeMode`, `ScoreNote`, `Measure`, `Score`
- [x] T011 Implement `src/core/math/coordinates.ts` — pure polar→Cartesian helpers (no React)
- [x] T012 [P] Implement `src/lib/default-handpan.ts` — Kurtd D Kurd 9 tuning; `src/lib/default-score.ts` seeded example score
- [x] T013 Implement `src/store/useScoreStore.ts` — Zustand store seeded with example Score + addNote/removeNote/setHand/setDuration/setStrikeMode
- [x] T014 Create `src/main.tsx` entry with React 19 root mount + StrictMode
- [x] T015 Create `src/App.tsx` shell composing Header + HandpanScore placeholder, reading the store
- [x] T016 Write unit tests for `core/math/coordinates.ts` (4 tests) in `tests/unit/core/math/coordinates.test.ts`
- [x] T017 [P] Add `index.html` (title + module) + favicon; plus store tests in `tests/unit/store/useScoreStore.test.ts`
- [x] (bonus) Write `quickstart.md` (Phase 1 artifact)

**Checkpoint**: Phase 1 complete — foundation ready. Proceed to Phase 2 only after gates pass.

---

## Phase 2: Foundational — Single-line Stave Renderer (US1)

**Purpose**: Data → VexFlow rendering on a single-line stave with hand/side mapping and annotation labels.

- [x] T018 Implement `src/core/vexflow/score-adapter.ts` — map `Score` -> `Stave` (`numLines:1`) + `Formatter`, R-notes above line (upward stem), L-notes below (downward stem), `BOTH` neutral (stemless) on line
- [x] T019 Create `src/components/editor/HandpanScore.tsx` — deterministic VexFlow renderer that clears container before each render
- [x] T020 Render the seeded example score and verify R/L placement (verified via adapter unit tests + SVG render test; dev server disallowed by AGENTS.md)
- [x] T021 Write adapter mapping tests in `tests/unit/core/vexflow/score-adapter.test.ts`

---

## Phase 3: Enter Strikes via Diagram (US2)

- [x] T022 Implement `src/components/handpan/HandpanDiagram.tsx` + `core/math/handpan-geometry.ts` (trig zonal layout)
- [x] T023 Wire diagram click → store `addNote(zoneId)` → live re-render of the stave
- [x] T024 Reflect configuration changes in the diagram (reads config from store; covered by component test)

---

## Phase 4: Toolbar & Real-time Editing (US3)

- [x] T025 Implement `src/components/toolbar/Toolbar.tsx` — duration, hand, strike-type selectors
- [x] T026 Wire toolbar → store selectors; edits re-render VexFlow immediately
- [x] T027 Add note delete + hand-toggle reflecting on the stave

---

## Phase 5: Polish & Cross-Cutting Concerns

- [x] T028 Handle measure overfill (remaining-beats indicator) — `src/core/math/beats.ts` + HandpanScore indicator
- [x] T029 Per-measure time signature editing — `useScoreStore.setMeasureTimeSignature` + Toolbar `<select>`
- [x] T030 Component tests for HandpanScore + HandpanDiagram (RTL) — `tests/unit/components/editor/HandpanScore.test.tsx` (HandpanDiagram already covered)
- [x] T031 README + quickstart.md — root README.md created; quickstart.md refreshed to final state
- [x] T032 Run quickstart validation end-to-end — gates green (70/70)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately.
- **Rendering (Phase 2)**: Depends on Phase 1 (types + store + adapter math). Delivers US1 (MVP viewable score).
- **Diagram (Phase 3)**: Depends on Phase 2 (stave must render) + Phase 1 (store). Delivers US2.
- **Toolbar (Phase 4)**: Depends on Phase 3. Delivers US3.
- **Polish (Phase 5)**: Depends on all above.

### User Story Dependencies

- **US1 (P1)**: MVP — requires Phase 1 + Phase 2.
- **US2 (P2)**: independent after US1 foundation.
- **US3 (P3)**: independent after US1 foundation.

### Parallel Opportunities

- T002/T003/T006/T007/T008/T010/T012/T017 can run in parallel (independent config files / types).
- Phase 2–4 stories can proceed independently once Phase 1 is complete.

## Implementation Strategy

### MVP First

1. Complete Phase 1 (Setup).
2. **STOP and VALIDATE**: `tsc --noEmit` + ESLint + math tests green.
3. Complete Phase 2 → **STOP and VALIDATE**: seeded score renders with correct R/L placement.
4. Then Phase 3, Phase 4, Phase 5.

## Notes

- Phase 1 is the exclusive focus of this iteration; tasks are concrete and individually assignable.
- `[P]` setup tasks touch disjoint files and can be executed together.
- Commit after each logical task group using conventional commits.
