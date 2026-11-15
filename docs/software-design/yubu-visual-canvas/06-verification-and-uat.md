# Verification and UAT

## Execution status

The table below is the planned case catalog, not an assertion that every subcase has run. R1 now has implemented code and executed automated evidence in [verification results](verification-results.md), including explicit coverage limits. The earlier build/lint baseline remains historical; no production verification or manual UAT is claimed.

Use synthetic fixtures: empty scene; mixed board with all kinds; 1,000-element benchmark; limit-boundary scene; malformed/newer backup; two tabs on the same document. Preserve expected semantic snapshots excluding remapped IDs and generated timestamps. Test storage behavior in a real browser IndexedDB as well as isolated validators. Use separate browser profiles to prove portability, not just in-memory serializer equality.

| Case | Requirement / risk | Preconditions and approach | Expected evidence / environment |
|---|---|---|---|
| TEST-01 | REQ-01, BR-05 | Local DB empty; create two documents, rename with Unicode/blank/121 characters; duplicate; search; trash, cancel deletion, restore, then permanent delete | Fresh identities/references, proper validation/lifecycle, no cross-document edits; unit + browser integration |
| TEST-02 | REQ-02 | Mixed scene; create/edit every shape, note and text; change style, move/resize, reload | Semantic content and styles unchanged; invalid size/color/text limits rejected; browser E2E |
| TEST-03 | REQ-03, BR-02 | Bind source/target anchors, label and elbow; move/resize; attempt self-link and directed duplicate; reverse link; cancel gesture; delete source then undo | Correct endpoints/no orphan binding, rule outcomes and single-step undo; domain + browser |
| TEST-04 | REQ-04, BR-07 | Draw at zoom extremes; erase then undo; load valid raster; wrong MIME, oversized and decompression-heavy image; reload offline | Point alignment and restored stroke; assets present; invalid images no-write; browser + decoder validation |
| TEST-05 | REQ-05 | Mixed multiselect containing connected shapes; duplicate; group/move/align/distribute/ungroup; attempt nested frame | Internal links remapped, external links not copied, positions preserved, nested frame rejected, delete atomic; domain + browser |
| TEST-06 | REQ-06, BR-01 | Pan negative coordinates, zoom 10/100/400%, fit board, create/drag through transformed viewport | World geometry invariant, hit-test and export agree; pointer/trackpad and keyboard controls; browser |
| TEST-07 | REQ-07, BR-03 | ≥100 committed commands incl text/drag/stroke/delete/group; undo/redo; type after undo; cancel gesture | Coalescing boundaries correct; redo cleared on new action; camera not in history; native text behavior intact; domain + browser |
| TEST-08 | REQ-08, NFR-02 | Save while newer edit arrives; inject quota/transaction abort/unavailable; crash after committed versus pending edit; stale second tab save; corrupt current record with valid checkpoint | Saved only after latest relevant commit; no silent overwrite; failed record recoverable as new copy; pending loss is honestly surfaced; real IndexedDB + controlled faults |
| TEST-09 | REQ-09, BR-06/07 | Backup mixed board, import in separate profile; cancel; invalid refs, duplicate IDs, NaN-like invalid numeric input, future schema, invalid base64, script/URL fields, >20 MiB file; SVG/PNG full/selection/empty/oversize | Full semantic round-trip with IDs remapped; asset bytes match; no writes on rejection or external fetch/code execution; bounds/labels visible and scale guard explained; browser + visual review |
| TEST-10 | REQ-10 | Open each seed twice, edit one, reload both | Independent editable copies; seed unchanged; no partial record on canceled chooser; integration |
| TEST-11 | REQ-11 | R2 synthetic owner/editor/viewer in two workspaces; repeat upload; inject asset upload failure; revoke editor during session; try direct API/socket/asset access | Tenant isolation, verified invites, idempotent upload and original preserved; partial upload not visible; unauthorized access denied at server; staging |
| TEST-12 | REQ-12 | Two editors mutate different and same fields; delete versus edit offline; reconnect; local undo; add/resolve comment; restore snapshot | Defined convergence, actor-scoped undo, comment permissions and new restore revision; no erased peer work; staging. Exact conflict oracle supplied by WORK-08 |
| TEST-13 | REQ-13 | Feature-specific format/fidelity fixtures after WORK-10 | Unsupported features reported and no false import fidelity; discovery gate, no current test implementation |
| TEST-14 | REQ-14 | Workshop roles, private input visibility, timer/voting/presentation scenarios after WORK-11 | Explicit authority/visibility and durable results; discovery gate |
| TEST-15 | REQ-15 | Provider denial, timeout, duplicate webhook, spending cap, canceled preview and generated-edit undo after WORK-12 | No duplicate or unapproved edit/content disclosure; bounded cost and deterministic retries; discovery gate |
| TEST-16 | REQ-16 | Selected identity/payment provider sandbox after commercial specification | Tenant entitlement boundaries, replay/refund and retention behavior per future contract; optional gate |
| TEST-17 | NFR-01 / NFR-02 | Recorded hardware and release browser; benchmark cold local load plus 30 s pan/drag; repeat ≥5 times; record save times | Open ≤2 s, interaction p95 ≤32 ms, save p95 ≤1 s; traces and any target changes documented |
| TEST-18 | NFR-03 | Keyboard-only create/select/edit/move/connect/export; screen reader with element list and dialogs; contrast and automated checks | Core flows possible without mouse; focus, names, announcements and errors usable; applicable WCAG review evidence |
| TEST-19 | NFR-04 / NFR-06 | Latest release-time desktop browsers, supported and narrow viewport; disconnect network after load | Functionality and storage recovery consistent, bundled assets work; narrow layout explains limits; version matrix recorded |
| TEST-20 | NFR-05 / NFR-07 | Production build dependency/license/CSP review; hostile imports, network inspection and diagnostics export | No board content leaves device in R1; no secrets or executable import content; license conditions satisfied; evidence attached |
| TEST-21 | NFR-02 / NFR-07, release | Prior-version fixture upgrade, failed migration, install prior static bundle against compatible schema, restore external backup | Original data retained on failure; no schema downgrade write; rollback and data recovery demonstrated separately |

## UAT and exit criteria

Carl is the intended R1 business acceptance owner; execution is pending. Technical execution ownership is unassigned. UAT-A (OBJ-01): brainstorm 15 notes, group themes, draw freehand annotation and connect six decisions/actions on the **same** canvas; use both modes without conversion. UAT-B (OBJ-02): close/reopen, duplicate, recover from induced save failure, export backup and import in a separate profile. UAT-C (OBJ-03): export a readable system diagram with notes and images, full board and selection, checking font/arrow/image/clipping fidelity.

Collect app/browser version, fixture, timestamps, screenshots/output files, elapsed task time and actual failures. Gate: all R1 functional and NFR cases pass or an explicit target/scope revision is recorded before release; no unresolved silent data loss, content execution, blocked core keyboard flow or connector corruption. Exceptions cannot silently waive the user's combined-canvas direction. R2 UAT additionally requires invited roles, concurrent edits/reconnect and revocation with actual staging service contracts. No R2 release until these are concrete and executed.

## Proposed icon-library verification

[ICON-TEST-01–09](icon-library/delivery-and-verification.md#planned-verification--none-executed-for-this-extension) cover search/insertion, mixed scenes, migration/rollback, hostile definitions, portability, source fidelity, containers and accessibility. These are planned checks; existing R1 evidence does not establish symbol support. Carl's new diagram task UAT and the existing release gates both require execution before release.

## Proposed expanded-template verification

[TPL-TEST-01–07](template-library/delivery-and-verification.md#planned-verification--not-executed) add gallery/detail, duplicate-safe create, atomic insertion/undo, content/preview fidelity, symbol compatibility and keyboard checks. Execution status is now in template-library/implementation-progress.md; existing TEST-10 evidence alone covers only the original starters. Carl's template UAT and existing release gates must be executed for the selected expanded set.
