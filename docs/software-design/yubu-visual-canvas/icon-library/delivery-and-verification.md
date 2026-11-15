# Delivery, verification, release and registers

## Delivery

This is a feature epic across multiple ticket branches, not a `yubu-r1` branch. Documentation lives on `feat/yubu-icon-library-specification`. Ticket branches below are proposed; they have not been created by writing this pack. Sequential dependencies can be stacked on a verified predecessor; record base commits and test the integrated tip. Independent asset research can proceed separately without changing the scene contract. Full catalog expansion is retained in scope, but must be decomposed from audited archive contents rather than claiming these starter tickets complete it.

| Slice | Result | Readiness | Requirement / tests |
|---|---|---|---|
| [YUBU-106](../tickets/YUBU-106.md) | Audit official sources and normalize representative generic/AWS/GCP/brand fixtures | Ready: bounded discovery | ICON-REQ-06; ICON-TEST-07 |
| [YUBU-107](../tickets/YUBU-107.md) | Add validated definitions and schema-2 symbol persistence/backup/export | Discovery needed: YUBU-106 | ICON-REQ-03/04; ICON-TEST-03/04/05 |
| [YUBU-108](../tickets/YUBU-108.md) | Insert and edit generic/AI symbols from an accessible searchable library | Dependency pending: YUBU-107 | ICON-REQ-01/02/05/08; ICON-TEST-01/02/06/09 |
| [YUBU-109](../tickets/YUBU-109.md) | Add reviewed application and LLM brand catalogs | Discovery needed: per-asset rights/fidelity | ICON-REQ-06; ICON-TEST-07 |
| [YUBU-110](../tickets/YUBU-110.md) | Add AWS starter services and inventory full AWS expansion | Discovery needed: archive and rights audit | ICON-REQ-06/07; ICON-TEST-07/08 |
| [YUBU-111](../tickets/YUBU-111.md) | Add GCP starter services and inventory full GCP expansion | Discovery needed: archive and rights audit | ICON-REQ-06/07; ICON-TEST-07/08 |
| [YUBU-112](../tickets/YUBU-112.md) | Verify mixed boards and rehearse the symbol release | Dependency pending: chosen release tickets | ICON-REQ-01–08; ICON-TEST-01–09 |

First ready slice: YUBU-106. No implementation is blocked on deciding the final number of branded icons; generic groundwork can advance after the bounded format audit. Provider publication depends on its asset review, not on inventing a blanket license. Carl decides stage selection; technical/source review owner is unassigned. No effort estimates, delivery dates or budget are asserted.

## Original verification catalog — current execution recorded separately

The raster-backed cloud subset now has [execution evidence](implementation-progress.md). The broader proposed vector/symbol/container cases below are not all complete; ICON-DEC-06 defines the delivered boundary.

| ID | Fixture / action | Expected result and evidence |
|---|---|---|
| ICON-TEST-01 | Search 5,000 synthetic entries with exact/prefix/alias/no-match queries, pack filters and ties; include Unicode and empty query | Stable ordering/count, keyboard-visible results, clear-filter recovery and measured proposed p95 budget; no logged search text |
| ICON-TEST-02 | Insert at negative coordinates at 10%, 100%, 400% zoom using click/keyboard/drag; Escape; limits; failed local module | Correct world placement, one history step, focus/selection, no partial node or orphan definition on cancellation/failure |
| ICON-TEST-03 | Mixed board: 20 symbols across generic and reviewed packs plus shapes/notes/raster/strokes; connect, rotate, resize, group, align, duplicate, delete and undo/redo | Geometry, labels, definition deduplication and all bindings survive; undo restores artwork after last instance deletion; one authoritative scene |
| ICON-TEST-04 | v2 save/reopen/checkpoint/duplicate; JSON restore in clean profile with catalog unavailable; SVG/PNG full/selection export including repeated gradient IDs, rotated labels, transparent art | Semantic equality except documented fresh identities/revisions; self-contained artwork and notices; no clipping, paint collision, substitution or external request; compare screenshots/contact sheet |
| ICON-TEST-05 | v1 fixture migration, interrupted transaction, quota denial, stale v1 tab, corrupt/future v2, path bomb, deep tree, hash mismatch, unknown href/script/XML, byte/pixel/cumulative limits | Valid v1 retained, v2 atomic; unsupported files rejected without writes; draft remains exportable; no execution/network; rollback recovery demonstrated |
| ICON-TEST-06 | Insert >20 unique definitions, toggle/reload/remove favorites, hide pack, import a board with unknown-to-catalog definitions | Recent bounded/deduplicated, favorites cap100 enforced accessibly, in-use scene-derived, existing nodes unaffected; preference reset safe |
| ICON-TEST-07 | Audit every included manifest item against pinned source + terms + normalized output; compare raster/vector at small/large sizes | No published item lacks provenance/disposition/notices/fidelity review; references and CSV dispositions reconcile; no cropped Lucid assets |
| ICON-TEST-08 | Insert generic and reviewed cloud boundaries; move/group/delete/undo with members; attempt nested frame | Existing top-level semantics hold, corner mark survives portability; nesting limitation explained and enforced |
| ICON-TEST-09 | Keyboard-only search→insert→label→connect→export; close/focus restore; automated accessibility plus manual screen reader; minimum/narrow viewport | Named controls, understandable announcements/focus and usable existing fallback; no conformance claim from automated checks alone |

Run meaningful unit/contract tests for definition validation/search/migration plus cross-feature browser flows. Use existing build/lint/unit/Playwright commands and Node setup from the project README. Record exact browser/OS/build versions; earlier R1 passes are not icon evidence. Exercise current supported Chromium, Firefox, WebKit plus native release-browser review, keeping the existing host-support limitations visible. Re-run existing storage/recovery and mixed-canvas regressions. Measure existing NFR-01 scene targets with symbols and proposed library budgets; capture compressed payload sizes per pack rather than bundling a whole third-party catalog blindly.

Carl UAT: create a person→application→AI model→database diagram, use recognizable reviewed brands/cloud nodes, edit labels, save, reload and move the JSON backup to another profile. Explain a failure/recovery path and locate a component by alias. Record completion time and any missing icons; do not silently convert requested missing entries to completed scope.

## Release and operations

1. Freeze schema-2 grammar/budgets after YUBU-106. Complete implementation/selected-pack reviews and all automated checks. Record approved versus withheld packs and unexecuted manual checks.
2. Before first schema-changing save, retain/export the pre-migration original per ICON-CT-03. Rehearse one old board, one new board, quota failure and a stale tab. Existing R1 release gates remain; no production deployment is performed by this planning work.
3. Smoke: search, insert, connect, save/reload, backup/restore and SVG/PNG export with network disabled after load. Verify no third-party requests; notices included in app distribution, portable definitions and an export attribution companion when required by reviewed terms. Any asset whose terms cannot support the intended export is withheld, with a named generic alternative.
4. Go only with zero unresolved semantic-loss/import-execution defects, passing schema migration and agreed budgets or documented disposition, completed selected-asset review and Carl's task acceptance. Manual assistive-technology and native-browser gates need actual evidence. No committed launch date is inferred.
5. Stop rollout on missing artwork, data loss, migration conflict, executable import, blocked export or unreviewed published asset. Keep v2 data; return to a compatible build or recover the pre-migration copy separately. Do not downgrade records in place. Export new edits before any recovery; a v1 copy cannot contain later symbols.

Maintenance: pin catalogs and hashes, review upstream editions deliberately, test compatibility before replacing defaults, preserve old embedded artwork, and show deprecation in search. Asset removal affects new insertion only. Support information includes app/schema/pack edition and content-free error codes; users deliberately export diagnostics. No labels/searches/artwork telemetry. Local settings clear independently of documents. No new infrastructure, alert service, remote access roles or credential rotation is applicable. Maintenance/incident ownership is unassigned pending implementation; Carl owns personal UAT and product selection.

## Risks and open decisions

| ID | Risk / basis | Mitigation / owner / state |
|---|---|---|
| ICON-RISK-01 | Medium uncertainty, high distribution impact: official diagram downloads do not alone establish all application/backup/export rights | Exact asset review, notices, withhold unsupported uses; unassigned / open |
| ICON-RISK-02 | High relevance: strict v1 schemas and old tabs can reject or overwrite new data without migration safeguards | ICON-CT-03 and fault fixtures; unassigned / open |
| ICON-RISK-03 | Medium likelihood: historical names/artwork in screenshots differ from current source sets | Explicit current/legacy mapping and immutable editions; unassigned / open |
| ICON-RISK-04 | Medium likelihood, high rendering/security impact: complex source SVG, malicious portable paths or oversized catalogs | Closed grammar, bounded cumulative budgets, raster fallback, audit and perf tests; unassigned / open |
| ICON-RISK-05 | Medium UX risk: large library competes with canvas space and icon-only choices become inaccessible | Minimum-viewport design, named controls, keyboard/manual UAT; unassigned / open |
| ICON-RISK-06 | High expectation risk: a starter pack is mistaken for all Lucid libraries | Full category reconciliation and separate expansion tickets; Carl / proposed sequencing |

ICON-DEC-01–05 live in [technical design](technical-design.md#decisions); do not duplicate definitions. Decisions preventing provider implementation readiness are exact source editions/terms and successful normalization. Final release pack breadth is a product decision; neither issue blocks the first audit. No unseen screenshot brand has been asserted as identified.

## Traceability and pickup

| Outcome | Requirement | Design | Work | Verification |
|---|---|---|---|---|
| ICON-OBJ-01 | ICON-REQ-01/02/05/08 | Library experience; ICON-BR-01/02/03 | YUBU-108 | ICON-TEST-01/02/06/09 |
| ICON-OBJ-01 | ICON-REQ-03/04 | ICON-CT-01–03 | YUBU-107 | ICON-TEST-03/04/05 |
| ICON-OBJ-01 | ICON-REQ-06 | Catalog map; ICON-DEC-02/05; provenance contract | YUBU-106/109/110/111 | ICON-TEST-07 |
| ICON-OBJ-01 | ICON-REQ-07 | Frame presets; ICON-CT-02 | YUBU-110/111 | ICON-TEST-08 |
| ICON-OBJ-01 | Existing NFR-01–07 | Existing constraints plus proposed library budgets | YUBU-107/108/112 | ICON-TEST-01–09 and R1 regression matrix |

Read the feature index → catalog CSV → requirements → contracts → chosen ticket. Start YUBU-106; update dependent readiness with concrete fixtures, then implement YUBU-107 before the library. Completion means implemented behavior, executed evidence, reconciled inventory and updated release records; this document supplies none of those test results. Expansion beyond starters is discovery until the exact audited catalog is decomposed.

Readiness review: lifecycle coverage, named inventory, states, contracts, dependencies, recovery and traceability are specified as proposals. Source/archive normalization and exact asset terms remain discovery; stage breadth remains unapproved. Local document links and candidate-ID uniqueness are checked separately. The original R1 implementation and its verification status are unchanged.

Documentation validation executed 15 November 2026: 165 unique candidate IDs, 95 local Markdown file links resolving across the parent/extension pack, and a clean whitespace diff check. No icon implementation or browser checks were executed.

## Template dependency boundary

The subsequent [template epic](../template-library/delivery-and-verification.md) uses reviewed symbol definitions for selected stage-B content. YUBU-107 supplies portable definitions; YUBU-109–111 supply selected provider packs. Generic template gallery/content work is independent. Template tests extend mixed-board round trips rather than claiming icon verification alone proves templates.
