# Noir appearance and native infographic shapes — execution record

15 November 2026 · Local implementation; no push, deployment or formal release acceptance.

The requested finish line is the connected [dark-mode pack](README.md), following planning with software-idea-to-sdlc, implementation with sdlc-to-software and existing frontend conventions. Carl's latest direction supersedes the initial slate palette: Dark site surfaces, panels, canvas and Dark export paper are **exactly #000000**. Neutral borders/grid distinguish controls; authored artwork retains its colors. Financial figures in reference screenshots are not imported or treated as verified claims.

## Delivered behavior and traceability

| Ticket / branch | Requirement → implementation → verification |
|---|---|
| YUBU-127 / `feat/yubu-127-dark-site-and-canvas` | DARK-REQ-01/02: System/Light/Dark selector on Home/editor, synchronous self-hosted preference bootstrap, live OS/cross-tab updates, session fallback and semantic surface tokens. DARK-TEST-01/02: isolated browser preference/data-integrity/axe/narrow-screen checks; pure appearance unit checks. |
| YUBU-128 / `feat/yubu-128-editable-infographic-symbols` | DARK-REQ-03/05: original Person, AI chip, Line, Bracket, Dashed rectangle and existing rectangle-based Colored bar presets; shared artwork/property/history/persistence/backup paths. DARK-TEST-03/04/06: insertion, properties, connectors, undo/redo/reload, clean-profile restore, genuine legacy record/download, quota interruption and stale-writer/cleanup integration checks. |
| YUBU-129 / `feat/yubu-129-themed-exports-and-verification` | DARK-REQ-04: explicit Transparent/Light/Dark SVG/PNG background; default unfilled artwork adapts only for display. DARK-TEST-05: downloaded SVG contents and actual PNG padding pixels, JSON unchanged. Integrated regression, build and visual evidence below. |

Branches are stacked, preserving prior review slices. Initial commits: specification `f52ecab`, appearance `34cf369`, native shapes/recovery `94882f1`, exports/check definitions `ea8a743`, pure-black correction `4ea5975`, final Noir surface/chip-label correction `32b8f2f`. Final integration/evidence lives on YUBU-129. Local tickets [127](../tickets/YUBU-127.md), [128](../tickets/YUBU-128.md), [129](../tickets/YUBU-129.md) refer to this record; no remote tracker records were created.

## Source and durable contracts

- `src/features/appearance/`: preference parser/resolver/provider, accessible control and semantic palette; `public/appearance-init.js` sets appearance before paint under unchanged CSP. View state never enters document history/revisions/backups.
- `editor/components/SceneArtwork.tsx`, `NativeSymbolArtwork.tsx`, `sceneAppearance.ts`, `shapePresets.ts`, `ShapeLibrary.tsx`: finite original native geometry and shared canvas/thumbnail/export rendering. Explicit custom colors and images are not inverted. Filled shapes retain authored text/colors; users can style custom low-contrast artwork.
- `documents/domain/document.ts`, `storage/localDocuments.ts`, `export/portableBackup.ts`, `editor/hooks/useBoardSession.ts`: read versions 1/2, create new boards as 2, reject new shapes disguised as 1 and mismatched backup envelopes. First successful v1 promotion atomically retains the raw original at `id:legacy-v1` with expected revision. Quota abort preserves the original; drafts remain exportable. Original-format download is available in editor Help, and permanent deletion removes the retained record. No lossy downgrade or automatic database clearing.
- Template seed factories remain explicitly v1 so published golden content fingerprints do not change for a schema-only update. Newly created persistent boards use v2. Provider `symbolDefinitions` are absent: the older icon pack's proposed schema-2 allocation is superseded and needs a future version. The broad provider catalog remains planned separately.
- `export/visualExport.tsx`, `ExportDialog.tsx`: Dark paper #000000, Light #ffffff, Transparent no paper; no canvas dots or editor selection exported. PNG uses the same SVG artwork. JSON preserves canonical authored colors.

## Verification and evidence

Final source checks passed on the code committed as `32b8f2f` (browser run preceded the commit, with source edits paused):

- **36 unit tests in 8 files**, TypeScript, ESLint and production build passed. Build retains non-fatal upstream Zod annotation warnings and the existing >500 kB bundle warning (588.90 kB JS / 180.69 kB gzip); no threshold was hidden or relaxed.
- **85 browser checks passed, 2 intentionally skipped, 0 failed/flaky** in one final 87-case run: 84 functional cases across Chromium/Firefox/WebKit and one reference Chromium benchmark. The other engines intentionally skip that benchmark. [Raw report](verification/browser-results.json).
- Environment: Node 22.23.5, Vite 6.4.6, Playwright 1.56.1, macOS 13.6.1; Chromium 141.0.7390.37, Firefox 142.0.1, WebKit 26.0. Browser runtime details are attached in the raw report.
- Reference workload: 1,000 elements, 1,000 connectors and 20,000 stroke points. Maximum of five opens **470.3 ms** (≤2,000); maximum of five save acknowledgments **535.9 ms** (≤1,000); 15-second pan/drag p95 **16.7/16.8 ms** (each ≤32). [Raw metrics](verification/benchmark-metrics.json). This is a local synthetic desktop reference, not a physical stylus/mobile or service guarantee.
- DARK-TEST-01–06 have targeted automated evidence for preference persistence/fallback, real IndexedDB migration/quota/reload/restore, native types/properties/connectors/history, settled dark view contrast/narrow Home, and downloaded SVG plus actual PNG background pixels. Existing mixed-board, image, stale-writer, offline, capacity and template fingerprint regressions also pass. Shared-engine regression does not exhaust every rotation/long-label/custom-color combination; those remain part of visual UAT.
- An earlier run passed all 84 functional cases but its benchmark evaluation was interrupted by a page navigation while verification work was active. [Earlier raw report](verification/interrupted-benchmark-run.json) is retained; it does not establish a failed timing budget. The final source-stable run above replaces that result without changing targets.
- Built-preview smoke on the retained `http://127.0.0.1:5173` origin: pure-black canvas, native editable original example, shape/export dialogs, zero page errors and zero external requests. Screenshots were inspected after CSS transitions settled; AI text stays on one line when the chip is resized to 65 units. The example is synthetic and is not inserted into Carl's existing browser profile.

Do not interpret planned acceptance cases as exhaustive executed coverage. Real browser scenarios and production-preview smoke use isolated synthetic profiles without clearing Carl's existing board data.

[Noir Home](verification/dark-library.png) · [Noir editor](verification/dark-editor.png) · [Shape palette](verification/dark-shapes.png) · [Export dialog](verification/dark-export.png) · [Built-preview smoke](verification/production-smoke.json).

## Remaining release gates

Carl's product UAT, manual screen-reader/focus assessment, current native Chrome/Edge/Firefox/Safari on supported operating systems, and hosted smoke/header/rollback rehearsal remain pending. The available Playwright 1.56.1 bundles run on macOS 13.6.1; this is not latest native-browser certification or full WCAG conformance. Broad cloud/provider icon packs and specialist templates remain outside this finite native-shape increment. Retained v1 originals omit later edits by design; do not overwrite v2 boards during rollback. Next: review the local Noir candidate and its editable exports against Carl's intended use.
