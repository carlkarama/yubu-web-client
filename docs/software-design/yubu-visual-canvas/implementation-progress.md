# R1 implementation progress

## Reference icons, shapes and emojis — 29 November 2026

Added 32 missing pieces to the existing 13-entry native library, with search/categories, status and flow icons, layout shapes and editable emoji text. [Coverage and execution record](icon-library/reference-expansion.md) maps the eight references to reusable parts and records 45 unit passes, 42 browser passes across three engines, type/lint/build checks and visually inspected local preview. Original screenshot financial content is not copied into the app; sliders/grids are static diagram pieces. New shape names require this updated client; original v1 recovery behavior remains covered.

Target: personal combined-canvas R1 plus supporting foundations. Implemented locally on 15 November 2026, Australia/Melbourne. Formal release acceptance remains pending the gates in [verification results](verification-results.md).

## Tickets and branch stack

| Local ticket | Feature branch | Initial implementation commit | Current cumulative result |
|---|---|---|---|
| [YUBU-101](tickets/YUBU-101.md) | `feat/yubu-101-document-foundations` | `0b2d6b7` | Canonical validation, revisions, transactions, checkpoints and lifecycle implemented and tested. |
| [YUBU-102](tickets/YUBU-102.md) | `feat/yubu-102-svg-canvas-engine` | `f74fd3a` | Native SVG selected; scene geometry/artwork/history and mixed qualification implemented. |
| [YUBU-103](tickets/YUBU-103.md) | `feat/yubu-103-mixed-canvas-editor` | `3f9d8e4` | Combined tools, media, selection, groups, properties, keyboard controls and history implemented. |
| [YUBU-104](tickets/YUBU-104.md) | `feat/yubu-104-local-document-library` | `ef4d31d` | Home, search, templates, duplication, trash and restore implemented. |
| [YUBU-105](tickets/YUBU-105.md) | `feat/yubu-105-portable-backups-and-verification` | `cba7103` | App assembly, editable/visual exports, recovery, browser compatibility, performance and release evidence implemented. Manual/native-browser acceptance gates remain. |

Branches are stacked in that order. Compare each to its immediate predecessor for the initial ticket diff; the last branch includes the full candidate and integration fixes. Earlier branch pointers retain the original review slices. Completion/verification statements apply to the cumulative latest branch, not an isolated historical branch before subsequent fixes. These are repository-local tickets; no remote tracker or PR was created.

## Preserved work and integration fixes

Original dirty prototype work was preserved as `7ca6212`; the planning pack as `f91c999`. Active prototype files were retired only after replacement. No existing database was cleared.

- `4f9fcc2`: retire the volatile prototype and update affected dependencies/tooling.
- `e172a80`: storage/tab failure recovery, binary asset records, temporary sessions and content-free local diagnostics.
- `d6b804e`: endpoint/element rendering caches, responsive/accessibility improvements and consistent frontend code.
- `1a9b2f7`: preserve whole words in diagram labels.
- `5b740d6`: configure validation without dynamic evaluation and assert strict-policy compatibility.

Changes follow [frontend conventions](../../../FRONTEND_CONVENTIONS.md): app composition → feature ownership → shared UI/diagnostics; pure scene rules remain separate from React input and storage. Blob ↔ byte conversion is confined to the local storage boundary. No API/server/authentication layer was invented for R1.

## Evidence and next action

Fresh lockfile install, TypeScript/build, lint, 21 unit tests and 42 browser scenarios passed. A separate reference performance run passed. Full details and numerical limits are in [verification results](verification-results.md). Browser source uses synthetic data in isolated profiles at port 4173; normal local use is port 5173.

WORK-01–06 are implemented. WORK-07 has automated evidence, notices/CSP defaults and recovery guidance; formal manual/native-browser/hosting gates remain. WORK-08/09 await DEC-04 before R2 implementation; later capabilities remain deferred.

Next: review the candidate against UAT-A/B/C and resolve the documented release gates. Do not restart WORK-01 or treat this record as a production deployment/sign-off.

## Template first-usable-release follow-on

The integrated candidate now includes 19 editable templates, gallery/detail previews and atomic insertion/undo. [Template implementation evidence](template-library/implementation-progress.md) records 30 unit passes, 42 existing browser regressions, 21 expanded template checks across three engines and the reference benchmark. Counts combine separate runs without counting overlapping template tests twice. Manual/native-browser/UAT/hosting gates remain; no new icon catalog, schema migration, push or deployment is claimed.


## Noir appearance and native infographic follow-on

The current candidate adds System/Light/Dark appearance, pure #000000 site/panels/canvas and Dark SVG/PNG paper; original Person/AI chip/Line/Bracket/Dashed rectangle presets; and safe v1-to-v2 native-shape promotion with retained original download. [Execution evidence](dark-mode/implementation-progress.md) records 36 unit and 85 browser passes (2 deliberate benchmark skips), performance and visual results. This supersedes earlier schema-1-only statements for the integrated candidate; template seeds remain v1 and provider symbol packs remain planned. Manual/native-browser/UAT/hosting gates remain pending.


## Searchable cloud-icon follow-on

Cloud icons are now accessible from the top of the editor rail: 305 AWS service entries and 261 current/legacy Google Cloud entries, provider/category/edition search, favorites/recent and asset-aware insertion. Existing image semantics provide save/reload/connectors/backup/export; there is no symbol-schema migration. The [execution record](icon-library/implementation-progress.md) records 42 unit passes, 104 browser passes (4 deliberate benchmark skips), all-PNG validation, safe failures, offline WebKit correction, both performance workloads and built-preview smoke. Earlier planning-only/icon-absent statements describe historical increments. Broader vector/application/LLM/container scope and manual/native-browser/UAT/hosting gates remain pending.

## Direct sticky-note editing — 16 November 2026

Clicking an existing note opens an editor inside the note; newly created notes immediately select their placeholder for replacement. Enter inserts a line. Click outside, Escape or Ctrl/Cmd+Enter finishes. Dragging still moves notes, and the inline editor follows camera zoom and note rotation. Changes use existing canonical scene history, typing groups and autosave, with no document-format change. SVG/PNG exports continue to render scene artwork rather than editing controls.

Verification: 42 unit tests passed; TypeScript, ESLint and production build passed. One scoped run passed 72 browser cases across Chromium, Firefox and WebKit: the new `tests/stickyNoteEditing.spec.ts`, core editor regressions and Noir appearance/export checks. Cases cover new/existing note typing, multiline text, undo/redo, reload, dragging, rotated/zoomed editing with properties hidden, keyboard entry and SVG export excluding editor markup. Built-preview smoke at port 5173 confirmed direct typing with properties hidden in an isolated profile; the rendered note was visually inspected. Existing upstream build warnings remain. No deployment or manual accessibility certification is claimed.

## General-purpose finance and civic symbols — 16 November 2026

Added original native vector Bank, Umbrella, Dollar sign, Dollar coin and Government building to Shapes and symbols and the properties insertion selector. Shared native-symbol classification supplies outline appearance, creation defaults and label rendering. These extend the validated v2 shape vocabulary; genuine v1 promotion and original checkpoints retain their existing behavior. Older clients that do not recognize these symbols cannot open those new boards/backups. There is no external icon dependency or provider artwork in this increment.

Verification: TypeScript, ESLint, 42 unit tests and production build passed. A scoped run passed all 33 cases across Chromium, Firefox and WebKit in `tests/darkMode.spec.ts` and `tests/stickyNoteEditing.spec.ts`. The expanded native-symbol case covers insertion, undo/redo, save/reload, connectors and clean-profile backup restore. New checks verify distinct finance/civic geometry, Noir outlines, edited size/label/color and SVG artwork export. Production preview at port 5173 was checked in an isolated profile and its Noir library visually inspected. Build retains existing upstream annotation/chunk-size warnings. No deployment was performed.

## Discoverable element duplication — 16 November 2026

A copy button beside Undo/Redo duplicates selected elements without requiring the properties panel. Existing Ctrl/Cmd+D and panel duplication remain available; keyboard help now lists the shortcut. The button is disabled without an element selection or when editing is locked. Copies reuse validated scene commands, assets, group membership and internal connector remapping, offset by 32 canvas units. A visual check found equal stacking indices could hide a copy behind its original; duplicated elements now receive indices above existing artwork while preserving their relative order. A failed toolbar commit does not select nonexistent copies.

Verification: 54 core/sticky-note browser cases passed across Chromium, Firefox and WebKit before the stacking correction. After that correction, all three targeted duplication cases passed again, along with 42 unit tests including the stacking regression, TypeScript, ESLint and production build. Browser coverage checks disabled state, hidden-panel note and group duplication, unique identities, offsets, undo/redo, parent references, save/reload and Ctrl+D. Built-preview smoke duplicates an inline-edited note with properties hidden; the final Noir rendering was visually inspected. Existing upstream build warnings remain; no deployment was performed.
