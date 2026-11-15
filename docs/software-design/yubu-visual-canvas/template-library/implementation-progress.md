# Template implementation and verification

15 November 2026 (Australia/Melbourne) · Local first usable stage-A candidate. No push, deployment or formal release acceptance performed.

## Finish line and result

The latest request invoked sdlc-to-software after the template plan. Applied its broad-request rule: deliver the first usable release and supporting foundations, keeping the plan's later stage-B/C features explicit. Delivered **19 templates**: four retained starters and 15 original generic diagram/workshop/layout scenes. Search by title/alias/tag/category, inspect an actual zoomable scene preview, follow related templates, create an independent named board or explicitly insert at the current viewport center. Insertion preserves the existing scene and internal bindings, remaps identities and is one asset-aware undo step. No schema migration or new dependency was needed for this stage.

Home quick-create still works. Home thumbnails now share seed rendering. Preview/cancel does not create a board; bad names and quota failures keep detail/retry usable. Retry retains one operation ID and reconciles a previously committed board instead of duplicating it. New-board creation inside a persistent editor requires flushing its existing draft; temporary sessions retain their explicit temporary semantics. Capacity failure is atomic and names the limit. New artwork was authored as editable scene objects, not copied screenshot images.

## Actual branch stack and status

| Ticket | Branch / checkpoint | Execution status |
|---|---|---|
| YUBU-113 | `feat/yubu-113-searchable-template-gallery` / `9378b48` | Gallery/search/details and durable creation implemented; automated coverage recorded below |
| YUBU-114 | `feat/yubu-114-original-diagram-and-workshop-templates` / `80a1895` | 15 original additions implemented; 19 total with retained four |
| YUBU-115 | `feat/yubu-115-insert-editable-template-scenes` / `9c9140c` | Insertion, scene+asset history, save-status race fix and content fingerprints implemented |
| YUBU-116 | `feat/yubu-116-specialist-template-capability-audit` / `911a63a` | [Audit](specialist-capability-audit.md) recorded; specialist representative fixtures remain discovery, not complete |
| YUBU-117 | `feat/yubu-117-verify-editable-template-release` / source fix `e80c9db`, format `5e1af4b`, test definitions `d4237b3` | Automated stage-A checks pass; final UAT/manual/native-browser release gates remain pending |

Branches are stacked in table order; review each against its immediate predecessor. Integration fixes live at the final tip. The source-fix browser run tested `e80c9db`; the next source commit only formats code. Final unit/type/lint/build checks were rerun after formatting. Test definitions and evidence are committed separately. The original prototype/R1/planning branches remain preserved.

## Source ownership and decisions

- `src/features/templates/templateCatalog.ts`, `originalTemplates.ts`, `boardTemplates.ts`: catalog/search and original editable seeds.
- `TemplateGallery.tsx`, `TemplatePreview.tsx`, `templates.css`: search/detail/use workflows and shared scene previews.
- `templateCreation.ts`: durable create/retry reconciliation through the existing local repository.
- `insertTemplate.ts`: validated pure scene/asset merge with identity remapping, translation and capacity errors.
- `templateFingerprint.ts`, `templateManifest.ts`, `scripts/generate-template-manifest.mjs`: immutable published content fingerprints; regenerate deliberately using `npm run templates:manifest` and review/tests.
- `editor/hooks/useBoardSession.ts`, `editor/sceneHistory.ts`: scene plus asset history; truthful immediate unsaved state after redo; existing revision/stale-writer recovery retained.
- `editor/BoardEditor.tsx`, `CanvasSurface.tsx`, `documents/DocumentLibrary.tsx`, `app/YubuApp.tsx`: viewport-center insertion, gallery entry points and new-board navigation. Shared Modal adds an optional width class only.

TPL-DEC-01/02/03 were selected as reversible engineering defaults under the implementation request: original local content, stage-A first, new-board primary/explicit insert secondary. Eagerly bundling this small catalog guarantees loaded-app offline use. Detailed UI metadata stays in the catalog; strict v1 boards get no lineage/unknown fields. Fingerprints cover the current image-free scenes, not an unimplemented external asset pipeline. No provider catalog or branded SVG was introduced.

## Executed checks

- Baseline before implementation: 21 unit tests passed.
- Final: **30 unit tests in six files passed**, including all-seed independent identity/integrity checks, deterministic search, fingerprint rejection, retry conflict handling, merged frame/connector integrity, combined capacity rejection and asset-aware undo/redo.
- Full regression run: **58 passed / two intentionally skipped**, comprising 42 existing functional browser checks, the first 15 template checks and one Chromium reference benchmark. [Raw regression report](verification/regression-results.json). The two skips are the existing Firefox/WebKit reference performance cases, not skipped functional checks.
- Final expanded template suite after capacity-message fix: **21/21 passed**, seven scenarios across Chromium/Firefox/WebKit. [Raw final report](verification/template-results.json). Together the two reports cover 63 distinct functional browser/project cases plus one reference benchmark; overlapping template cases are not counted twice.
- Template coverage: query/filter/detail/back/focus, empty/invalid/cancel, real IndexedDB save/reload, one-step insert undo/redo, quota recovery/double-submit, offline post-load use, narrow gallery, automated accessibility, clean-profile JSON restore, actual SVG/PNG downloads and atomic 2,000-element capacity failure. Imported SCAMPER retains 14 frame membership references.
- TypeScript build, ESLint and production Vite build passed after formatting. Node 22.23.5, Vite 6.4.6; host macOS 13.6.1. Browser environments recorded by existing regression tests: `[{"engine": "chromium", "version": "141.0.7390.37"}, {"engine": "firefox", "version": "142.0.1"}, {"engine": "webkit", "version": "26.0"}]`. Playwright 1.56.1 on this host uses frozen platform bundles; this is not a current native-browser certification.
- Existing mixed-board benchmark: max open 386.2 ms (≤2,000), max save 537.9 ms (≤1,000), pan p95 16.7 ms and drag p95 16.8 ms (≤32). [Raw metrics](verification/board-performance.json).
- Catalog search: 1,000 synthetic entries, 50 post-warmup samples, p95 3.2 ms (proposed ≤100). Warm local gallery/detail measurements 129.6/46.4 ms include browser-automation action overhead; one sample each, not a percentile claim. [Raw library metrics](verification/library-performance.json).
- Final compressed main JS: 177.71 kB versus prior 168.87 kB; approximately 8.84 kB increase, below the proposed 250 KiB catalog allowance. Existing nonfatal >500 kB main-chunk and Zod annotation notices remain; no dependency upgrade or warning suppression.
- Production smoke on the retained `http://127.0.0.1:5173` origin passed: built `/assets/index-eHGZ_Svz.js`, 19 gallery entries, eight Concept-map objects retained after real save/reload, zero page errors. [Raw smoke evidence](verification/production-smoke.json). Synthetic browser profile only; existing user records were not touched.
- Documentation validation: 146 local Markdown links resolve, 29 unique inventory IDs reconcile to 19 implemented entries, and whitespace diff checks pass.
- Visual inspection: desktop gallery, org-chart and SCAMPER details, and mobile gallery screenshots checked; wireframe/journey screenshots retained for review. Automated accessibility passes are not a manual screen-reader conformance claim. No third-party content requests were observed in exercised template flows.

Initial runs found test selector/count mistakes, then a real post-redo save-status race and a vague capacity message. Fixes were followed by clean targeted and regression runs; targets were not relaxed. Development screenshots were refreshed after the final UI refinements.

## Requirement evidence and limits

| Requirement / test family | Current evidence | Remaining gate |
|---|---|---|
| TPL-REQ-01/02 · TPL-TEST-01/02 | Search unit/perf; cross-browser gallery/preview/back/focus | Carl discoverability/content review |
| TPL-REQ-03 · TPL-TEST-03 | Durable create/reload, quota retry, duplicate prevention, invalid/cancel | Manual temporary-session and real-device review |
| TPL-REQ-04 · TPL-TEST-04 | Insert graph/frame/reference tests, browser undo/redo/reload, atomic capacity failure | Additional pointer placement is later; current insertion is viewport center |
| TPL-REQ-05 · TPL-TEST-05 | All 19 scene validation/fingerprints, editable seed structure, inspected examples, real exports | Carl acceptance of all content; exhaustive visual boundary review |
| TPL-REQ-06 · TPL-TEST-06 | Self-contained v1 backup restore in another profile, seed tamper rejection; no symbol dependency in stage A | Stage-B symbol edition/migration cases cannot pass before icon work exists |
| TPL-REQ-07 · TPL-TEST-07 | Native named controls, focused detail/back, automated axe and narrow viewport checks | Full manual keyboard/screen-reader UAT and current native-browser coverage |

## Retained later scope and next action

Ten catalog candidates remain stage B/C: AI workflow, AWS/GCP application examples, single-organization branded architecture, four BPMN families, attributed Speedboat and event floor plan. The [capability audit](specialist-capability-audit.md) names dependencies and follow-on briefs YUBU-118–126. YUBU-116 remains partly discovery; generic alternatives are not marked as satisfying these specialist families. The icon plan is still separate, with no placeable icon implementation claimed by this template release.

Next concrete action: Carl runs the template UAT tasks in the delivery plan and reviews [gallery](verification/template-gallery.png) / [details](verification/template-detail.png); implementation can then advance icon YUBU-106–108 and specialist discovery as a later increment. Formal release acceptance still requires manual assistive-technology review, supported native browser versions and actual hosting/recovery rehearsal. No production sign-off or user approval is fabricated.
