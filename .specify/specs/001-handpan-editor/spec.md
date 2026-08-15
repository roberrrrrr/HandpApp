# Feature Specification: Handpan Score Editor

**Feature Branch**: `001-handpan-editor`

**Created**: 2026-08-13

**Status**: Draft

**Input**: User description: "Build a single-line-stave Handpan sheet music editor for a professional handpan musician, solving the wasted-space problems of grid-based editors (e.g. Notepan), using real rhythmic figures and dynamic spacing via VexFlow."

## User Scenarios & Testing

### User Story 1 - Create and read a Handpan score on a single-line stave (Priority: P1) 🎯 MVP

A professional handpan musician needs to compose and read Handpan music on screen. Existing grid-based editors (such as Notepan) waste horizontal space because each cell is a fixed time slice regardless of its rhythmic value. This musician wants notation where a quarter note occupies half the width of a half note, exactly like traditional sheet music — but adapted to the Handpan's two-hand, single-line convention.

**Why this priority**: Without a correct, readable single-line stave, no other editing feature has value. The musician cannot compose or study the music.

**Independent Test**: Given a default score, the musician can open the editor and immediately see one horizontal staff line with at least one right-hand note rendered above the line and one left-hand note rendered below the line, with the Handpan diagram shown above the staff. No grid cells are visible.

**Acceptance Scenarios**:

1. **Given** an empty editor with a default Handpan configuration, **When** the musician opens the app, **Then** a single horizontal staff line is drawn with the Handpan instrument diagram positioned above it.
2. **Given** the default score contains a right-hand D3 quarter note and a left-hand A3 quarter note, **When** the stave renders, **Then** the D3 note appears above the line with an upward stem and the A3 note appears below the line with a downward stem.
3. **Given** a measure containing a half note and two quarter notes, **When** the stave formats automatically, **Then** the half note occupies twice the horizontal space of each quarter note (proportional rhythmic spacing), with no fixed grid cells.
4. **Given** a note is placed on a stave, **When** VexFlow formats the layout, **Then** the note carries an annotation labeling the pitch (e.g. "D3") or the Handpan zone number.

---

### User Story 2 - Enter strikes via the Handpan diagram (Priority: P2)

To enter music quickly, a musician wants to click a zone on the visual Handpan diagram (or pick a zone through a control) and have the corresponding strike appear on the stave with the currently selected hand, duration, and strike type.

**Why this priority**: Clicking a piano-roll or typing note names is slow for Handpan; the physical layout of the instrument is the natural input surface.

**Independent Test**: Given the diagram is visible and a default Handpan layout is configured, clicking any peripheral zone causes a note to appear on the stave in the currently selected hand, with a label matching that zone, without reloading the page.

**Acceptance Scenarios**:

1. **Given** the Handpan diagram renders a central "Ding" and N peripheral zones, **When** the musician clicks a peripheral zone, **Then** a note is appended to the current measure using the active hand, duration, and strike type.
2. **Given** a note has been placed, **When** the musician clicks the same zone again, **Then** the note is added as a new event (append), preserving previously entered notes.
3. **Given** the diagram reflects the configured instrument, **When** the configuration changes, **Then** the zone labels and positions update to match.

---

### User Story 3 - Refine notes in real time (Priority: P3)

A composer iterating on a piece needs to adjust duration, hand assignment, and strike type (normal, ghost/tap, slap) of existing notes and see the score re-render immediately.

**Why this priority**: Refinement is the core of composition; without fast edits the tool becomes a static viewer.

**Independent Test**: Given a rendered score with at least one note, changing the selected duration and re-entering a note produces a new note of the new duration; toggling a note's hand re-renders it on the opposite side of the line; ghost/slap toggles are reflected by a visible annotation.

**Acceptance Scenarios**:

1. **Given** the toolbar shows a selected duration, **When** the musician changes the duration and adds a note, **Then** the new note uses the newly selected duration.
2. **Given** a note exists on the stave, **When** the musician toggles its hand, **Then** it moves from above the line to below (or vice versa) with the stem direction flipped.
3. **Given** a note is marked as ghost or slap, **Then** the stave displays an annotation (e.g. "ghost" / "slap") near the note.

### Edge Cases

- What happens when a measure is overfilled (notes exceed the time signature's beat sum)? The composer is warned; excess notes are not dropped silently (assumption: show remaining beats; full validation deferred to a later phase).
- How does the system handle time-signature changes mid-score? Each measure carries its own `timeSignature`, so a measure may change signature independently.
- A strike that could be played with both hands (`BOTH`) is rendered as a neutral accent centered on the stave line, labeled with the zone id.

## Requirements

### Functional Requirements

- **FR-001**: The editor MUST render a Handpan score on a single-line stave (`numLines: 1`).
- **FR-002**: The editor MUST place right-hand (R) notes above the stave line with upward stems and left-hand (L) notes below with downward stems.
- **FR-003**: The editor MUST space notes using real rhythmic values (redonda, blanca, negra, corchea, semicorchea) via a real notation formatter (VexFlow `Formatter.FormatAndDraw`), not fixed grid cells.
- **FR-004**: The editor MUST render a Handpan instrument diagram (central Ding + peripheral zones at trigonometric positions) above the stave whenever a score is visible.
- **FR-005**: The editor MUST allow selecting a strike duration and hand, and adding a note to the current measure.
- **FR-006**: The editor MUST allow toggling a note's strike type between normal, ghost, and slap.
- **FR-007**: The editor MUST re-render the stave deterministically and without duplicate DOM when the score state changes.
- **FR-008**: The editor MUST persist in-memory score state in a single global store so all components react to the same source of truth.

### Non-Functional / Quality

- **NFR-001**: No use of `any` in TypeScript (`strict: true` enforced).
- **NFR-002**: Pure domain logic (notation conversion, polar geometry) MUST be separable from React rendering.
- **NFR-003**: Score re-render after a single-note edit MUST complete in under 100ms for scores up to 50 measures.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A musician can open the editor and see a single-line stave with a Handpan diagram and at least one R note above and one L note below, with no grid visible — in under 2 seconds of app start.
- **SC-002**: Proportional rhythmic spacing is achieved: a half note is rendered at least 1.9× the width of a quarter note (tolerance 5%) in a 4/4 measure.
- **SC-003**: A musician can enter 10 notes via diagram clicks or toolbar in under 15 seconds without a reload.

## Assumptions

- The target instrument is a 9-note Handpan with one central Ding (zone id 0) and 8 peripheral notes arranged in a fixed angular layout (the Kurtd D Kurd 9 tuning).
- The application is a single-page web app (desktop-class browser); offline-first/capability is out of scope for v1.
- "Both hands" (`BOTH`) strikes are rendered as neutral accents on the stave line, labeled by zone id; this is a v1 interpretation of a not-yet-standardized convention.
- Time signatures are per-measure (e.g. 4/4) and can vary measure to measure, but signature changes are a v1 read-only property set at measure creation.
- Playback (audio synthesis) is explicitly out of scope for v1 — the composer focuses on notation entry and editing.

## Key Entities

- **HandpanConfig**: instrument name and zones. The central Ding has `radiusRatio: 0` (placed at the circle center); peripheral notes have `radiusRatio ≈ 0.7` and distinct `angle` degrees.
- **Zone**: a playable cell with an `id`, `label` (e.g. "D3"), polar `angle`, and `radiusRatio`.
- **ScoreNote**: a single strike, identified by `zoneId`, assigned `hand` (R/L/BOTH), `duration`, and optional strike modifiers (`ghost`, `slap`).
- **Measure**: a container of notes bounded by a `timeSignature`; notes are appended to the last (current) measure by default.
- **Score**: the top-level document = title, BPM, HandpanConfig, and an ordered list of Measures.
