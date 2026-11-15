# Requirements and canonical rules

Status: the user authorized implementation of the R1 combined/local-first baseline below. R1 behavior is implemented; executed checks and remaining acceptance gaps are in verification-results.md. Later releases remain proposals. Priority P0 is release-critical; P1 is required for the named release but follows foundations. R3+ items are discovery briefs, not build-ready specifications.

## Actors, terms and access

Document = one editable board in R1; workspace = later cloud ownership boundary; element = shape/note/text/stroke/image; connector = independent binding between two connectable elements; frame = grouping/presentation region; snapshot = durable recovery copy; template = immutable seed cloned into a new document. Existing Section/Space types are prototype terms, not aliases for the future domain.

| Actor | Read | Edit | Share/admin | Delete/export |
|---|---|---|---|---|
| R1 local user | All records in current origin/profile | All local documents | No cloud sharing | All local documents |
| R2 owner | Owned/member documents | Yes | Grants, transfer, trash | Yes |
| R2 editor | Explicitly granted documents | Elements/comments | Cannot grant by default | Export; cannot trash document |
| R2 viewer | Explicitly granted documents | No | No | Export only if workspace policy permits |
| R2 operator | Service health metadata | No content by default | Audited break-glass process must be designed | No routine content export |

R1 has no identity protection against other people using the same browser/OS account. Browser isolation is not an account system. R2 enforces roles at API and sync gateway, not only through hidden buttons.

## Canonical rules

- **BR-01 geometry:** world coordinates use finite CSS-pixel units at zoom 1, support negatives, no fixed 5000 × 3000 limit. Width/height are positive. Pan/zoom never changes document geometry. R1 zoom range proposed 10–400%; angle is degrees normalized to [0,360). Input transforms are shared by render, hit-test and export.
- **BR-02 identity/integrity:** UUIDs identify documents/elements/connectors. References stay within a document. Frames cannot cycle or nest in R1. Connectors reference element IDs plus normalized boundary anchors; strokes and frames are not connectable in R1. Self-links and duplicate directed endpoint/anchor pairs are rejected; reverse links allowed. Deleting an element atomically removes attached connectors. Grouping preserves world geometry.
- **BR-03 history:** one completed drag, stroke, resize or group action is one undo step; typing coalesces until blur or 500 ms pause. Cancel restores pre-gesture state. New action after undo clears redo. At least 100 steps in current session; history is not a durable backup and does not cross document switches.
- **BR-04 durability:** save document and asset changes atomically with an expected revision. “Saved” means local transaction committed, not merely queued. Debounce ≤500 ms after a completed command. Quota/permission/conflict failures keep current edits visible and offer export/retry; never falsely mark saved. A stale tab becomes read-only with recovery export rather than overwriting a newer revision.
- **BR-05 lifecycle:** active → trashed → active or permanently deleted. Trash retains records until explicit permanent deletion in R1; no automatic expiry. Permanent deletion requires confirmation, removes local assets with no remaining references and cannot be undone through editor history. Duplicate/import/template always creates a new document identity and remaps element references.
- **BR-06 input limits:** names trimmed, 1–120 Unicode code points; labels ≤10,000 code points; notes/text are plain text. Proposed R1 guards: 2,000 elements + 2,000 connectors/document, 100,000 stroke points total/document, 20 MiB portable file, 10 MiB total raster assets/document. Reject nonfinite geometry, unsupported schema, bad references or over-limit input atomically with specific errors. Imports cannot execute HTML/scripts or load external URLs.
- **BR-07 assets/export:** accept PNG/JPEG/WebP files only after MIME, decoding, byte-limit and ≤16-megapixel checks. No remote-image hotlinks, video, executable SVG or embedded HTML in R1. Transparent SVG/PNG output uses full document bounds or selection with 24 world-unit padding; empty export shows guidance. Export JSON is portable editable backup; SVG/PNG are visual outputs. PNG export capped at 16 megapixels with explicit scale reduction choice.
- **BR-08 timestamps/privacy:** stored timestamps are UTC ISO-8601 strings, display in local timezone. Timestamps are not conflict keys. R1 board content stays on device; no content telemetry or third-party content upload. App font/assets should be bundled. No currencies/calculations apply to R1. Billing calculations are deferred to optional commercial design.

## Functional requirements

All rows specify actor, trigger and precondition through their behavior; canonical rules supply common validation. Each acceptance statement must be verified in the linked test family.

| ID / release / priority | Behavior, inputs and output | Observable acceptance | Test |
|---|---|---|---|
| REQ-01 R1 P0 | Local user creates, names, opens, duplicates, searches or trashes a document from Home | Two documents retain independent contents across reload; duplicate has fresh IDs; case-insensitive name search finds it; trash/restore/permanent delete follow BR-05; cancel changes nothing | TEST-01 |
| REQ-02 R1 P0 | In an open active document, add rectangle/ellipse/diamond, text and sticky note; edit content and fill/stroke/font; move/resize | All types coexist on same canvas, text retained after reload, style changes visible in export; invalid values rejected by BR-06 | TEST-02 |
| REQ-03 R1 P0 | Connect tool binds two eligible elements; edit label/arrow end and straight/elbow route | Endpoints follow moves/resizes; dangling references never saved; duplicate/self-link rules enforced; Escape cancels; no obstacle-avoidance guarantee | TEST-03 |
| REQ-04 R1 P0 | Pen/eraser on combined canvas; import local raster image | Stroke remains aligned through zoom; eraser removes a whole stroke in R1; image survives offline reload; invalid asset leaves document unchanged | TEST-04 |
| REQ-05 R1 P0 | Select/multiselect, duplicate/delete, group/ungroup into a frame, align left/center/top and distribute horizontally | Group move retains relative positions; duplicate remaps internal links and omits external links; deletion follows BR-02; keyboard alternatives available | TEST-05 |
| REQ-06 R1 P0 | Pan/zoom/fit using pointer/trackpad and controls | Negative positions reachable; fit contains board; tool placement is correct at 10%, 100%, 400%; camera does not create history | TEST-06 |
| REQ-07 R1 P0 | Undo/redo completed edit commands | BR-03 boundaries hold, including connector deletion, grouping and stroke erasure; editing text keeps native text shortcuts contextual | TEST-07 |
| REQ-08 R1 P0 | Autosave/reopen current document and recover failures | BR-04 “Saved” only after commit; refresh restores last committed state; quota/conflict never silently destroys persisted or in-memory data | TEST-08 |
| REQ-09 R1 P0 | Export/import versioned Yubu backup; export SVG/PNG | Semantic JSON round-trip including assets and bindings; malformed/newer files rejected before write; canceled import no-op; visual outputs meet BR-07 | TEST-09 |
| REQ-10 R1 P1 | Choose blank, flowchart, brainstorm or mixed planning template | Templates clone independent IDs; all editable; saving never mutates source seed | TEST-10 |
| REQ-11 R2 P0 | Authenticated owner uploads a local copy, invites verified members, grants/revokes roles | Cloud copy has explicit ownership; upload repeat is idempotent; local original retained; viewer writes denied; revoked connections stop receiving content | TEST-11 |
| REQ-12 R2 P0 | Authorized editors co-edit with presence, comments and version snapshots | Offline/reconnect changes converge; local undo excludes another editor's work; stale grants denied; restore makes a new snapshot and retains history | TEST-12 |
| REQ-13 R3+ discovery | Diagram power tools: libraries (icon sub-scope refined below), pages/layers, auto-layout, ERD/org charts, Mermaid and selected import formats | Each gets a versioned format specification and fidelity fixtures before implementation; unsupported source features produce explicit reports | TEST-13 |
| REQ-14 R3+ discovery | Facilitate/present/plan: timer, voting/private input, frames-to-slides, breakout areas, cards/tables/timelines | Separate authority, clock/vote visibility and persistence rules must be specified and rehearsed before release | TEST-14 |
| REQ-15 R3+ discovery | Optional AI and external integrations | Explicit provider/data consent, cost limits, secret handling and failure/retry contracts precede use; generated edits previewed and undoable | TEST-15 |
| REQ-16 optional commercial discovery | SaaS billing, quotas, enterprise identity/admin/audit/retention | Validate business need; define entitlements, payment replay/refund and tenant boundaries before build | TEST-16 |

## Nonfunctional requirements (proposed targets)

| ID | Target and verification |
|---|---|
| NFR-01 | On a recorded reference desktop/browser, open 1,000 elements/1,000 edges/20,000 stroke points within 2 s from local storage; interaction p95 frame time ≤32 ms over a 30 s pan/drag trace. Use repeatable fixture, record hardware and traces; hard guards remain BR-06. |
| NFR-02 | Save completes ≤1 s p95 after command end for benchmark board; recover last successful commit after forced termination. Loss window excludes uncommitted edits; do not promise zero loss after abrupt power failure. Portable backup restore must succeed in a separate browser profile. |
| NFR-03 | All R1 actions have keyboard-accessible controls, visible focus and named input/error states; element list supports select/edit/move/delete without pointer. Target WCAG 2.2 AA for applicable UI, verify manually and with automated checks; no conformance claim until reviewed. |
| NFR-04 | Test latest stable Chrome, Edge, Firefox and Safari at release on desktop; record exact versions then. Minimum full editor viewport 1024 × 768; narrow screens support home/export and explain editing limitations. Tablet/touch quality is a later extension, not assumed from mouse code. |
| NFR-05 | Untrusted imports/assets cannot execute code or fetch remote content; enforce limits before allocation where possible; production CSP and dependency/license review required. No secrets in client bundle. |
| NFR-06 | R1 works without network once app is loaded, using bundled assets; offline fresh launch is outside R1 unless a service-worker feature is separately accepted. No service availability SLA for personal local use. R2 availability/recovery commitments remain DEC-04. |
| NFR-07 | Domain validation/storage tested independent of renderer; pinned engine version and migration fixtures required for upgrades. Record content-free save/export error counts locally only; users may export diagnostics deliberately. |

Proposed outcome events: `document_created`, `save_committed`, `save_failed`, `backup_exported`, `visual_export_completed`; include duration/result/schema/app version, exclude labels, names and content. R1 counters stay local and can be reset. Carl assesses OBJ-01 / OBJ-03 through task observation; fixtures measure OBJ-02. R2 telemetry access/retention requires DEC-04.

## Proposed refinement of library scope

The library portion of REQ-13 is now specified by [ICON-REQ-01–08 and ICON-BR-01–05](icon-library/requirements-and-experience.md). These add searchable placeable symbols and reviewed architecture containers as a proposed follow-on release, while the implemented R1 baseline remains unchanged. Other REQ-13 power tools remain discovery. ICON rules apply only when the extension is implemented; they do not retroactively claim symbols or schema 2 exist in R1. Existing BR-01–08 and NFR-01–07 continue as referenced there.

## Proposed template-library refinement

REQ-10 remains the implemented four-starter baseline. [TPL-REQ-01–07 and TPL-BR-01–04](template-library/design.md) now specify implemented stage-A discovery/preview, independent editable creation and explicit insert-into-board behavior; symbol/specialist stages remain proposals. Specialist templates refine the relevant REQ-13 scope without marking BPMN or other new engines implemented. Icon and template namespaces are separate; symbol-based template portability inherits ICON contracts rather than defining another symbol format.
