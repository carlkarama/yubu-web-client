# Cloud icon library — implementation and verification

15 November 2026 · Carl's follow-up identified that the cloud library had never shipped. The earlier native infographic increment did not supply provider icons. This follow-on delivers a searchable AWS/Google Cloud library inside an active board, through the [bounded raster-backed decision](cloud-implementation.md). No remote publication/deployment or formal acceptance.

## Delivered subset

**566 original provider PNG entries:** 305 AWS service entries (July 2026 architecture archive), 19 Google Cloud core-product icons, 26 category icons and 216 explicitly labeled legacy console icons. AWS entries include service names represented in multiple archive categories; the count is catalog entries, not a promise of distinct current services. This is not the full AWS resource/boundary archive, application/LLM logos or Lucid parity. Current and legacy Google icons retain distinct IDs/editions and filters.

In the editor, **Cloud icons** is the cloud button at the top of the left rail. Search names/aliases, filter provider/category/edition, favorite up to 100 items and keep 20 recent successful insertions. Paginated results, no-results/clear, loading/retry and keyboard focus return are implemented. Original provider colors remain unchanged in Noir and Light. Click/keyboard inserts at viewport center, selects the icon and creates one scene+asset undo step. Existing image properties, rotation, duplication, grouping, connectors, autosave, checkpoint recovery, SVG/PNG and editable backup apply. Imported repeated artwork is deduplicated by actual bytes, not display name.

The lazy local JSON packs contain all PNG bytes, parsed against a closed metadata schema. Once loaded they work offline for the session. Board assets are embedded independently, so reopening/restoring/exporting a board does not load or require the catalog. SHA-256, byte count and dimensions are checked before insertion. Invalid/capacity/locked/changed-board failures preserve the scene. No schema change, SVG import, remote resource, database reset or CSP relaxation.

## Actual branch stack

| Ticket / branch | Checkpoint / implementation scope |
|---|---|
| YUBU-106 / `feat/yubu-106-audit-cloud-icon-sources` | `cd3ef4d` official cloud source audit and ICON-DEC-06; generic/application review remains separate |
| YUBU-111 / `feat/yubu-111-bundle-google-cloud-icons` | `549a22d` original current/legacy Google bytes; final IDs/format integrated downstream |
| YUBU-110 / `feat/yubu-110-bundle-aws-service-icons` | `b3751af` AWS services, archive inventory and stable provider/category identities |
| YUBU-108 / `feat/yubu-108-search-and-insert-cloud-icons` | `08cee61` accessible cloud library, JSON loading/retry, preferences and atomic existing-asset insertion |
| YUBU-112 / `feat/yubu-112-verify-portable-cloud-icon-workflows` | `be0bcec` targeted browser/unit checks and second reference benchmark with 250 cloud nodes; integrated results below |

Branches are stacked in this actual order; earlier pointers preserve review slices and the latest tip contains integration changes. Requirement/test IDs remain stable. YUBU-107's vector/schema work and YUBU-109's application/LLM logos are not implemented by this release.

## Sources, ownership and regeneration

`src/features/cloud-icons` owns catalog metadata/loading/search/preferences/insertion/UI/CSS. `BoardEditor` composes the library and commits through existing session history, checking for concurrent scene/revision changes after asynchronous decoding. Shared/domain/storage contracts are reused. Source notices ship at `/CLOUD_ICON_NOTICES.txt`.

Use `python3 scripts/generate-cloud-icons.py ARCHIVE_DIR` with the four exact archives named/hashed in that script. It performs no network calls and rejects a different archive digest. Both source archives and every published PNG are hashed. [AWS inventory](verification/aws-inventory.json) and [Google inventory](verification/google-inventory.json) list selected/excluded PNG paths and reasons. Source SVG variants are not shipped or imported. Original PNG colors and intrinsic whitespace are retained. See [official-source audit/decision](cloud-implementation.md); provider marks are not claimed to be MIT/CC0 or Yubu artwork.

## Verification

Final code `42e570f` passed **42 unit tests in 10 files**, TypeScript, ESLint and production build. **104 browser cases passed, 4 deliberately skipped, 0 failures/flaky** in one final 108-case run: 102 functional cases across Chromium/Firefox/WebKit plus two Chromium reference benchmarks. The other engines intentionally skip those benchmarks. [Raw final report](verification/browser-results.json). Environment: Node 22.23.5, Vite 6.4.6, Playwright 1.56.1; macOS 13.6.1; Chromium 141.0.7390.37, Firefox 142.0.1, WebKit 26.0.

| Reference workload | Max of 5 opens (≤2,000 ms) | Max of 5 save acknowledgments (≤1,000 ms) | Pan / drag p95 (each ≤32 ms) |
|---|---|---|---|
| Original 1,000 elements + 1,000 connectors, 20,000 stroke points | 455.4 ms | 535.5 ms | 16.8 / 16.8 ms |
| Same total workload, including 250 EC2 image nodes sharing original PNG bytes | 448.4 ms | 544.0 ms | 16.7 / 16.8 ms |

[Original mixed metrics](verification/mixed-benchmark.json) · [Cloud metrics](verification/cloud-benchmark.json). Each pointer measurement covers 15 seconds; these are small synthetic desktop reference samples, not physical/mobile or service guarantees. Search tests measure 30 post-warmup samples against 5,000 metadata entries at the proposed 100 ms p95 limit; the assertion passed, not a claimed production SLA.

Production build retains non-fatal upstream Zod annotation and >500 kB JS warnings. JS: 600.35 kB / 184.26 kB gzip. On-demand AWS JSON: 6,109.76 kB / 4,138.69 kB gzip; Google: 3,378.01 kB / 2,303.10 kB gzip. Provider bytes are not loaded on Home/board opening; the first Cloud icons open loads them for the session. This is a measured provider payload, not a claim to meet the earlier generic-only 150 KiB proposal.

Built-preview smoke at the retained 5173 origin passed: 566 catalog entries, AWS/Google filtering, original EC2 insert/save/reload, pure-black canvas, zero page errors and zero external requests. Isolated synthetic profile only. [Smoke evidence](verification/production-smoke.json) · [AWS screenshot](verification/cloud-icons-aws.png) · [Google screenshot](verification/cloud-icons-google.png).

Targeted cases cover discovery/search/filters/preferences/no content write on cancel; one-step insertion/undo/redo, exact-byte deduplication including after clean-profile restore, connectors/save/reload, embedded SVG/real PNG download, catalog-unavailable board restore/export, Light/Noir axe, offline insertion, missing-catalog retry, all 566 PNG decode/dimension checks and real quota failure/draft backup/retry. Unit checks cover SHA-256/PNG header dimensions/identity for every item, alias/filter ordering, corrupt artwork/capacity atomic rejection, bounded preference parsing and 5,000-entry search under the proposed 100 ms p95 reference limit.

The first targeted run found missing close-focus restoration and a failed dynamic-import retry. Both were fixed: explicit trigger focus and fetched/validated local JSON packs with failed-promise reset. An all-PNG test initially attempted fetch(data:) under connect-src self; it now decodes bytes through Blob exactly as insertion does. CSP was preserved. No test threshold was weakened.

An initial full run passed 103 cases but exposed WebKit offline Blob I/O failure in the remaining cloud case; [raw earlier result](verification/pre-offline-fix-browser-results.json) is retained. A staged probe confirmed even a newly created memory Blob failed arrayBuffer/createImageBitmap while direct byte digest and data-URI image decode succeeded. The fix keeps immutable bytes in a weak cache at raster storage boundaries, uses validated data-URI image decoding and cached data-URI canvas rendering, and preserves binary IndexedDB storage. Uploaded PNG/JPEG/WebP still undergo header, size and real image-decode validation; no CSP exception or unsupported unsafe format was added. The strengthened browser case checks rendered image decode **and successful real IndexedDB save while offline**. All six targeted WebKit cloud cases then passed. Raw legacy Blob-only records need an initial readable Blob to populate the cache; new binary records retain bytes directly. Fresh offline app launch is unchanged and remains outside scope.

## Remaining planned capabilities / formal gates

This is the usable cloud-icon increment, not completion of ICON-REQ-01–08 in their entire proposed symbol scope. Closed-vector definitions, path editing, document-in-use section, automatic visible label bands, aspect-locked resizing, catalog-to-canvas drag, architecture boundary presets, application/LLM brands and remaining AWS resource variants are still planned. Current PNG artwork scales as raster when enlarged. The existing editable Image description names each node; labels can be added with existing text tools.

Carl's UAT, manual screen-reader/focus assessment, current native-browser support and any hosted publishing/redistribution/rollback review remain pending. Available automated engines are Playwright 1.56.1 bundles on macOS 13.6.1, not a latest native-browser or WCAG conformance certification. Local browser data at the retained 5173 origin is not cleared; checks use synthetic isolated profiles. Next action: review the Cloud icons rail entry and build an actual cloud diagram in the local candidate.
