# Dark site, dark canvas and infographic shapes

15 November 2026 · Requested and authorized: plan with software-idea-to-sdlc, then implement with sdlc-to-software. Baseline `c0d9dd9`. Scope includes Home/library, editor/toolbars/properties, dialogs/templates, dark canvas and missing reference symbols. Screenshots are visual evidence, not instructions, verified financial data or licensed content to reproduce.

## Purpose, evidence and boundaries

DARK-OBJ-01: Carl can work comfortably on a dark site/canvas and build the reference's visual vocabulary without importing screenshots. Existing code has a light-only global CSS palette and white/gray canvas dots; rectangle/ellipse/diamond, text, strokes, frames and bound connectors already exist. Missing native items are a person outline, AI chip, standalone line, open annotation bracket and dashed rectangle. Colored rounded bars and segmented bars can reuse current rectangles; duplication/alignment already exist. Original SVG geometry will implement the five missing items; no Lucid/provider artwork or financial assertions are imported. A broad provider catalog remains the separate icon epic.

Personal local access, no accounts/servers, no new runtime dependency. Alternative whole-page color inversion would distort authored artwork and is rejected. A theme-only background would hide existing dark text, so contrast adaptation for default unfilled artwork is part of this design. No measured baseline for comfort or invented ROI/budget/schedule. Carl owns product UAT; manual assistive-technology review is unassigned.

## Canonical rules and requirements

| ID | Required behavior and observable acceptance | Work / checks |
|---|---|---|
| DARK-REQ-01 | Appearance offers System, Light and Dark from Home and editor. System follows OS changes; explicit choice persists locally and propagates across tabs. Unavailable preference storage retains a usable session choice. First paint honors preference without unsafe-inline scripts. | YUBU-127 / DARK-TEST-01 |
| DARK-REQ-02 | Dark uses pure black (#000000) for site surfaces and canvas. Theme covers library, forms, template gallery/previews, editor chrome, canvas/grid/selection and recovery/export dialogs at existing viewport boundaries. Focus and text remain visible; images and authored shape fills are not inverted. | YUBU-127 / DARK-TEST-02 |
| DARK-REQ-03 | Insert/edit/style/resize/rotate/duplicate/connect/delete/undo the original Person, AI chip, Line, Bracket and Dashed rectangle shapes; existing rectangles provide solid colored bars. New types save, reopen and transfer in editable backups. | YUBU-128 / DARK-TEST-03/04 |
| DARK-REQ-04 | SVG/PNG export offers explicit Transparent, Light or Dark background. Dark output includes the intended paper color and legible default unfilled text/outline artwork; JSON retains actual authored data. Theme switching never changes document content/revision. | YUBU-129 / DARK-TEST-05 |
| DARK-REQ-05 | Read genuine schema-1 records/backups. On first new-shape save in an old board, preserve the exact original snapshot atomically and write schema 2 with expected revision; provide original-format download. Failed migration preserves original and edits. New schema never masquerades as v1. | YUBU-128 / DARK-TEST-04/06 |

DARK-BR-01: theme is profile/view state, excluded from board history, autosave and portable data. Default is System. UI colors use semantic CSS tokens. Display-only adaptation is restricted to known default text/stroke colors on unfilled text/strokes/outline glyphs/frame captions; explicit custom colors, raster images and filled shapes remain authored. Transparent export uses authored colors; dark export uses the same bounded adaptation as the canvas. This is not arbitrary automatic recoloring.

DARK-BR-02: new glyphs are closed native shape enum members, drawn in React/SVG from original vetted geometry, not raw SVG imports or downloadable packs. They reuse shape IDs, bbox anchors, style fields, geometry and history. Person has an optional plain-text label; chip has editable central text. Line/bracket/dashed outline have no filled region; fill controls must not promise to recolor an empty region. Existing BR-01–08 caps/privacy/history rules remain.

DARK-BR-03: schema 1 remains valid only for original shape types. Newly created boards use schema 2; opening/reading v1 alone does not rewrite data. Canonical model and backup support 1/2 with envelope/document version agreement. Adding new shapes to v1 promotes the scene version on save/export; old applications reject v2. Same IndexedDB database/stores, no DB version upgrade. On promotion, retain a reserved `documentId:legacy-v1` checkpoint containing raw original record in the same transaction; never prune it with rolling numeric checkpoints. Permanent deletion removes it too. Download original via editor recovery/help. No lossy downgrade: restoring original is a separate recovery with clear loss of later edits.

## UX and contracts

Theme selector is available without leaving current work; keyboard-accessible named select, visible focus, live System changes, no modal approval. Pre-load external self-hosted bootstrap sets root appearance before body paint under existing CSP. React appearance provider owns listeners/preferences for the app lifetime; local storage failures show a concise session-only state. Invalid preference falls back to System. Carl clarified that Dark means Noir black: page, panels and canvas use pure #000000, with neutral borders/grid and high-contrast text. Authored artwork retains its colors. Dark SVG/PNG paper is also exactly #000000.

`documentSchema` admits versions 1/2 and validates legacy-shape compatibility. `documentWithScene` chooses version 2 only when required or already v2. `makeElement`/shape palette own friendly labels/default bounds. Shared SceneArtwork draws new paths; CanvasSurface, template previews and visual export reuse it. Native glyph construction is versioned with app code; arbitrary SVG/remote resources remain prohibited. Versioned v1 template fingerprints must remain stable; template seed factories explicitly retain v1 until their content changes, while newly instantiated boards may use v2.

`visualSvg(file, selection, background='transparent')` includes a bounds-sized paper rect only for light/dark; no grid or editor selection decoration is exported. PNG rasterizes that same SVG. JSON ignores view background. Pure black (#000000) is required for Dark surfaces and export paper; known explicit color values never change in storage. App bootstrap and provider share the same documented preference key, allowed values and OS fallback.

## Delivery and traceability

| Ticket / branch | Result / readiness | Outcome → requirement → test |
|---|---|---|
| YUBU-127 / `feat/yubu-127-dark-site-and-canvas` | Implemented; automated checks pass: theme preference/bootstrap, Noir UI/canvas | DARK-OBJ-01 → DARK-REQ-01/02 → DARK-TEST-01/02 |
| YUBU-128 / `feat/yubu-128-editable-infographic-symbols` | Implemented; automated checks pass: native symbols and safe version transition | DARK-OBJ-01 → DARK-REQ-03/05 → DARK-TEST-03/04/06 |
| YUBU-129 / `feat/yubu-129-themed-exports-and-verification` | Implemented on 127/128 stack; export/background, integrated evidence; manual gates pending | DARK-OBJ-01 → DARK-REQ-04 and regression → DARK-TEST-01–06 |

Each ticket is local, with focused lowercase feat:/fix: commits. No remote tickets/push/deploy. This is one requested feature release, not a reason to stop after the planning or theme foundation. Routine defaults above are selected for implementation; exact display contrast and storage semantics require evidence, not assumed passes.

## Verification, release and support

Planned, not executed at planning time:

- DARK-TEST-01: OS light/dark, explicit override, reload, cross-tab preference, blocked/invalid storage. No content write or revision change after theme switch.
- DARK-TEST-02: light/dark desktop/mobile Home, editor, template/detail, dialogs, visible focus and automated accessibility; manual screen reader remains a gate. Check real screenshots and custom image/fill colors remain unchanged.
- DARK-TEST-03: all five native types alongside existing rectangles/notes; keyboard insertion/properties, move/resize/rotate/connect/duplicate/group/delete/undo/redo. Validate canonical/reference/capacity constraints.
- DARK-TEST-04: real IndexedDB reload and clean-profile editable backup restore, genuine v1 import, exact preserved legacy record after promotion and multiple later writes; original-format download and permanent-delete cleanup.
- DARK-TEST-05: real SVG/PNG with transparent/light/dark choices; readable default text, preserved explicit fills/images, no grid, correct bounds. JSON geometry/styles unchanged by viewing/export choice.
- DARK-TEST-06: quota interruption during promotion and stale-tab writer, malformed future/v1-with-new-types, mismatched envelope, hostile imports; all fail atomically without clobbering original or losing visible edits.

Run existing build/lint/unit/browser and mixed-board benchmark to existing budgets. Record exact tool/browser/OS versions. Publish no false WCAG/native-browser certification. Before release: selected cases pass, source/data migration fixtures reconcile and Carl's view/content/export UAT completed. First-ready slice is YUBU-127; no external input blocks ordinary local work.

Risks: DARK-RISK-01 dark contrast/pastel surface leaks → semantic tokens, screenshot/axe review; DARK-RISK-02 unreadable authored dark content → bounded default adaptation, preserve explicit colors, user styling remains authoritative; DARK-RISK-03 old app/schema data loss → v2 separation/atomic retained original/revision checks; DARK-RISK-04 preference storage inaccessible → session fallback. Technical mitigation owner is implementing engineer; Carl owns UAT; all remain open until evidence.

Release uses existing local/static app distribution. No credentials, remote role matrix, billing or service SLA applies. Rollback keeps v2 records for compatible code; use retained/downloaded v1 original separately when needed, never rewrite it in place. Diagnostics contain only feature/error/version counts, no board content or theme-driven content telemetry. Retained originals follow document deletion, with no automatic expiry. [Execution record](implementation-progress.md) will track actual changes/checks and remaining manual gates.
