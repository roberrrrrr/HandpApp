# Handpan Score Editor Constitution

## Core Principles

### I. Spec-Driven Development
Every change begins with intent, not code. The mandatory sequence is Spec → Plan → Tasks → Implement. Specifications describe WHAT users need and WHY, never HOW (no languages, frameworks, or code structure). Each phase produces a Markdown artifact that feeds the next, so the coding agent receives structured context instead of ad-hoc prompts. An independent checkpoint must validate each increment before proceeding.

### II. Type Safety
TypeScript is compiled with `strict: true`. The use of `any` is forbidden under all circumstances; every value MUST carry an explicit type. Public APIs and module boundaries are typed so the shape of data is unambiguous and refactorable. The compiler is a gate, not a suggestion.

### III. Domain Logic Isolation
Business/pure logic (VexFlow adapters, polar-geometry math, score model) is decoupled from React presentational components, following container-presentational / clean-boundary discipline. No rendering concern (VexFlow, SVG, React) leaks into core logic, and no domain rule lives inside a component body. This keeps the model independently testable.

### IV. Deterministic Rendering
The VexFlow renderer MUST clear its container (`container.innerHTML = ''`) before every render and never duplicate DOM nodes. Render passes are pure functions of state, so identical state always yields identical output with no leaked event listeners or stale staves.

### V. Single-Line Stave Notation
Handpan notation uses a single-line stave (`Stave({ numLines: 1 })`). Notes above the line are right-hand (R) strikes with upward stems; notes below are left-hand (L) strikes with downward stems; notes on the line are neutral accents. The notation MUST use real rhythmic figures and dynamic spacing (VexFlow `Formatter.FormatAndDraw`), never fixed grid cells.

## Additional Constraints

**Technology stack**: React 18+, TypeScript `strict`, Vite + SWC compiler, VexFlow v4+ (camelCase API: `numLines`, `fillStyle`, `strokeStyle`), Zustand for global state, Tailwind CSS for styling, native SVG for the instrument diagram, Lucide React for icons.

**Target platform**: Desktop-class web application running in modern browsers (Chromium/Firefox/Edge); no native bundling required for v1.

**Performance**: Score rendering must remain responsive for scores up to 50 measures; re-render latency MUST stay under 100ms after a single-note edit.

## Development Workflow

1. Author the specification (`spec.md`) focusing on user value and acceptance scenarios.
2. Derive the technical plan (`plan.md`) with the chosen stack, structure, and phased approach.
3. Generate traceable tasks (`tasks.md`) in checklist format, ordered by priority and dependencies.
4. Implement phase by phase; commit after each logical task group with conventional commits.
5. Typecheck (`tsc --noEmit`) is a required validation gate before declaring a phase complete.
6. Each user story MUST be independently testable and deliver a viable increment (MVP-first).

## Governance

This constitution supersedes ad-hoc practices. Amendments require: a documented rationale, a version bump (MAJOR for incompatible principle removals, MINOR for additions/expansion, PATCH for clarifications), and an updated ratification date. All contributors MUST verify compliance against this document.

**Version**: 0.1.0 | **Ratified**: 2026-08-13 | **Last Amended**: 2026-08-13
