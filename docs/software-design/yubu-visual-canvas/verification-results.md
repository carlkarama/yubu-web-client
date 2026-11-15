# Executed verification and remaining release gates

15 November 2026 · Local R1 candidate · Node 22.23.5 / npm 11.2.0 · Apple M2 Pro, 16 GiB RAM.

## Checks actually executed

| Check | Result | Evidence / scope |
|---|---|---|
| Fresh lockfile install | Passed | `npm ci` with a task-local cache after moving the old generated dependency directory aside; no source/data reset. |
| TypeScript + production build | Passed | Vite 6.4.6, React 19.0.0; production output generated in ignored `dist`. |
| ESLint | Passed | Entire repository, no errors or warnings. The historical conditional Hook errors were removed with the retired prototype. |
| Domain/storage unit tests | 21 passed, 4 files | Validation, references, duplication, grouping/movement, geometry, history, stale revisions/concurrent writes, trash/delete/recovery and legacy/binary asset records. |
| Functional browser scenarios | 42 passed | 14 scenarios each on Chromium 141.0.7390.37, Firefox 142.0.1 and Playwright WebKit 26.0; [machine-readable cases](verification/browser-results.json). |
| Engine qualification | Passed on all three engines | One board with 20 shapes, 10 attached arrows, 20 notes, 10 strokes and 2 raster images; fit/zoom, group/undo, reload and semantic portable round-trip. Included in the 42 scenarios. |
| Large-board benchmark | Passed on reference Chromium | 1,000 elements, 1,000 connectors, 20,000 stroke points; five opens and saves plus 15 seconds pan and 15 seconds drag. [Raw measurements](verification/benchmark.json). The same reference benchmark is intentionally skipped on the other two engine projects. |
| Automated accessibility | Passed for tested screens | Axe WCAG A/AA checks on Home/editor, plus core keyboard actions and narrow-screen export checks. Included in browser scenarios; not manual conformance certification. |
| Production dependency audit | 0 reported findings | [Recorded audit](verification/production-audit.json). Development lint dependencies still report seven moderate advisories associated with minimatch; no production runtime findings. |
| Source/delivery review | Completed | Multiple local commits on five stacked feature branches; no remote issues, push, deployment or account changes. |

The build emits non-failing third-party annotation notices and a chunk-size warning: main JS is approximately 555 kB uncompressed / 169 kB gzip. No WAN startup SLA was measured. The original thresholds were retained.

The final combined browser run completed with **43 passed and two intentionally skipped reference benchmark cases** (the benchmark runs only on reference Chromium; all 42 functional cases ran). An earlier repeat encountered three Firefox driver timeouts; a clean Firefox rerun and the final combined run passed without relaxed timeouts. The validator's independent eval capability probe was also disabled before schema construction, and explicit script-policy violation checks now pass on all three engines. No policy was weakened.

The final visual review corrected whole-word wrapping in narrow diagram labels and added its regression test. Screenshots and case data above are refreshed from the final run at code commit `5b740d6`.

## Performance measurements

Maximum of five local opens: **410.3 ms** (target ≤2,000 ms). Maximum of five save acknowledgments, including debounce: **520.8 ms** (target ≤1,000 ms). Pan p95: **16.7 ms**; drag p95: **16.8 ms** (each target ≤32 ms).

Timing uses the browser clock from actual UI action to rendered hit regions or acknowledged save status. The app is already loaded; this is local-document performance, not cold browser/network boot. Benchmark tracing is disabled to avoid measuring trace collection overhead. Pointer samples drive real React/SVG input and rendering; this is a synthetic desktop workload, not a physical stylus or mobile-device measurement. Five save samples are a small reference sample, not a service guarantee.

## Coverage against the planned catalog

- TEST-01–10: core R1 success/failure behavior automated through domain/storage and browser scenarios. Semantic backups include geometry, styles, bindings and image bytes; imports use new identities. This does not imply every catalog boundary/visual combination has been exhaustively exercised.
- TEST-08: real-browser quota failure/retry, stale-tab rejection with notifications disabled, corrupted record recovery as a new copy, temporary-session acceptance and reload persistence passed. Unexpected power loss and complete device loss were not physically simulated.
- TEST-09: JSON round-trip into an independent browser profile, future-schema rejection with no new record, SVG output and PNG pixel-content checks passed. PNG scaling-limit UI, every rotated/long-text combination and every JPEG/WebP variant remain additional manual/fixture coverage.
- TEST-17: the reference mixed workload passed as above. TEST-18/19: automated accessibility and three available engine bundles passed; current native-browser and manual assistive-technology coverage remain pending.
- TEST-20: no external content requests were observed in the tested local flows; imports reject unknown executable fields; runtime notices and CSP defaults are included. A hosted security-header configuration has not been exercised.
- TEST-21: legacy Blob-backed storage reads, unsupported schema rejection and recovery preservation are tested. Future schema backfills and an actual hosted rollback rehearsal are not claimed.
- TEST-11–16 belong to R2/R3+/commercial work and were not run.

## Remaining gates before formal release acceptance

Carl's UAT-A/B/C (including usability/time-to-task assessment), manual screen-reader/focus review, current native Chrome/Edge/Firefox/Safari on supported operating systems, additional file/visual boundary review, and any real hosting/smoke/rollback rehearsal remain pending. The newest Playwright browser bundle does not support this macOS 13 host; 1.56.1 is pinned and its WebKit build is frozen. These results therefore do not satisfy a claim of latest native-browser support or full WCAG conformance.

The local candidate is available for review and personal evaluation. R2 collaboration, subscriptions and publication are outside this implementation.

## Visual evidence

[Home](verification/yubu-library.png) · [Mixed canvas editor](verification/yubu-editor.png) · [Built local preview](verification/yubu-live-preview.png)

## Template first-usable-release follow-on

The integrated candidate now includes 19 editable templates, gallery/detail previews and atomic insertion/undo. [Template implementation evidence](template-library/implementation-progress.md) records 30 unit passes, 42 existing browser regressions, 21 expanded template checks across three engines and the reference benchmark. Counts combine separate runs without counting overlapping template tests twice. Manual/native-browser/UAT/hosting gates remain; no new icon catalog, schema migration, push or deployment is claimed.


## Noir appearance and native infographic follow-on

The current candidate adds System/Light/Dark appearance, pure #000000 site/panels/canvas and Dark SVG/PNG paper; original Person/AI chip/Line/Bracket/Dashed rectangle presets; and safe v1-to-v2 native-shape promotion with retained original download. [Execution evidence](dark-mode/implementation-progress.md) records 36 unit and 85 browser passes (2 deliberate benchmark skips), performance and visual results. This supersedes earlier schema-1-only statements for the integrated candidate; template seeds remain v1 and provider symbol packs remain planned. Manual/native-browser/UAT/hosting gates remain pending.


## Searchable cloud-icon follow-on

Cloud icons are now accessible from the top of the editor rail: 305 AWS service entries and 261 current/legacy Google Cloud entries, provider/category/edition search, favorites/recent and asset-aware insertion. Existing image semantics provide save/reload/connectors/backup/export; there is no symbol-schema migration. The [execution record](icon-library/implementation-progress.md) records 42 unit passes, 104 browser passes (4 deliberate benchmark skips), all-PNG validation, safe failures, offline WebKit correction, both performance workloads and built-preview smoke. Earlier planning-only/icon-absent statements describe historical increments. Broader vector/application/LLM/container scope and manual/native-browser/UAT/hosting gates remain pending.
