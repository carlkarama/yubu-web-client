# Delivery plan and developer backlog

No estimates or deadlines are asserted: staffing, budget and engine fit are unknown. Slices are sequenced by behavior and risk. The user subsequently authorized R1 implementation. WORK-01–06 are implemented; WORK-07 retains manual/current-native-browser release gates. See implementation-progress.md and verification-results.md for actual evidence.

## Implementation slices

| ID / readiness | Result and scope | Inputs / touchpoints | Dependencies | Acceptance and verification / release |
|---|---|---|---|---|
| WORK-01 **Implemented** | Versioned canonical model, validators, local repository with revisions/checkpoints and portable fixture | CT-01/02, BR-01–08; feature-owned documents/domain and documents/storage; existing types/store are reference only | None; preserve dirty working tree before edits | TEST-01 / TEST-08 / TEST-09 storage-level scenarios, NFR-02 / NFR-05 / NFR-07; include corruption/quota/stale-tab tests. No engine required. R0→R1 foundation |
| WORK-02 **Selected and qualified** | Choose one engine supporting mixed diagrams + brainstorm; deliver comparison record and throwaway spike | DEC-01, CT-03; current package stack, official library docs | None; no production SDK purchase implied | Same fixture: 20 shapes, 10 bound arrows, 20 notes, 10 strokes, 2 raster images; fit/zoom/group/undo/export/reload. Record losses, license obligations, React compatibility, keyboard gaps, 1,000-element trace and future sync approach. Acceptance: one viable recommendation with demonstrated zero semantic loss or explicit contract revision. R0 decision gate |
| WORK-03 **Implemented** | Replace fixed canvas with one scene, tools, camera, shape/text/note/connector editing | REQ-02 / REQ-03 / REQ-06; CT-03; App/Canvas/Section/Toolkit replacement | WORK-01 + engine decision | TEST-02 / TEST-03 / TEST-06, NFR-01 / NFR-03; mixed board preserves bindings at negative coordinates and zoom extremes. R1 |
| WORK-04 **Implemented** | Freehand/images, multiselect/group/align, history and element list | REQ-04 / REQ-05 / REQ-07; BR-02/03/07 | WORK-03 | TEST-04 / TEST-05 / TEST-07, whole-stroke erasing and undo, image decode failures, keyboard-only manipulation; no second editor state. R1 |
| WORK-05 **Implemented** | Home/document lifecycle, templates, local autosave/status and conflict recovery | REQ-01 / REQ-08 / REQ-10; documents/templates; repository and command bridge | WORK-01 + WORK-03, integrate WORK-04 | TEST-01 / TEST-08 / TEST-10; no hidden default card, stale tabs cannot overwrite, pending edits remain recoverable, save status tracks commits. R1 |
| WORK-06 **Implemented** | JSON backup/import, visual SVG/PNG and recovery dialogs | REQ-09; CT-02/03; export feature | WORK-04 / WORK-05 | TEST-09 incl hostile files, full-board/selection clipping and cross-profile restore; BR-07 limits enforced. R1 |
| WORK-07 **Automated checks complete; manual release gates pending** | Browser/accessibility/performance gates, deployable static artifact, support and recovery rehearsal | NFR-01–07, release runbook, all R1 requirements | WORK-03–06 | TEST-17–21 and Carl's UAT; resolve baseline lint failures, choose supported Node/npm pair, lockfile install/build/lint pass, no content requests in network trace; no launch until gate evidence exists. R1 release |
| WORK-08 **Discovery needed** | Cloud architecture, identity, roles, sync provider, migration and operating model | REQ-11 / REQ-12, CT-04, DEC-04 | Engine decision; R1 model available | Threat/role model, reconnect demo incl delete/edit conflict and user-scoped undo; exact API/events/schema + retention/restore budget + cost comparison accepted as design inputs. R2 discovery; no live service creation |
| WORK-09 **Blocked by DEC-04 / WORK-08** | Accounts, private workspace, local upload, grants, comments, live presence/editing and snapshots | REQ-11 / REQ-12; contracts from WORK-08 | WORK-07 + WORK-08 | TEST-11 / TEST-12; tenant isolation, revoke-under-load, failed/repeated upload reconciliation and backup restoration; R2 ops gate required |
| WORK-10 **Discovery needed** | Specify advanced diagramming/import features by selected use case | REQ-13 | R1 feedback; file-format choices | TEST-13 fixtures and documented unsupported-feature policy; each selected feature becomes a separate ready slice. R3+ |
| WORK-11 **Discovery needed** | Specify facilitation/presentation/planning | REQ-14 | R1 feedback; R2 for team authority features | TEST-14 authority/visibility/timer and export scenarios; do not expose misleading private-mode promises. R3+ |
| WORK-12 **Discovery needed** | Evaluate AI and integration workflows | REQ-15 | Chosen provider and explicit data policy | TEST-15 costs/consent/replay/undo and provider fault behavior; no production secrets/client bypass. R3+ |
| WORK-13 **Blocked by DEC-06** | Validate commercial SaaS needs then design entitlements/admin | REQ-16 | Carl's product decision; commercial owners | TEST-16 contract suite and tenant/security design before implementation. Optional track |

WORK-01 and WORK-02 can proceed independently; this is dependency guidance, not an instruction to spawn agents. UX visual refinement can follow engine selection while repository work continues. WORK-08 may explore providers after DEC-01 without interrupting R1.

## Completion criteria

A slice includes implemented behavior, applicable unit/integration/browser evidence, updated contracts/fixtures and documentation, no unexplained check failures, and a reviewable change preserving unrelated work. Tests must assert business behavior and data safety, not duplicate implementation. Foundation tests are justified because persistent data and import validation are high consequence.

R1 is complete only when diagrams **and** brainstorming pass mixed-board UAT, data loss/recovery scenarios pass, build/lint are clean and browser/accessibility/performance evidence is attached. Documentation alone satisfies none of those gates. R2 additionally needs the concrete cloud design, authorization/reconnect coverage, backups/restore and named operations owner. Later feature briefs are not developer-ready tickets; refine and trace them before selecting them into a release.

## Proposed icon-library epic

The library portion of WORK-10 / REQ-13 is refined by [YUBU-106–112](icon-library/delivery-and-verification.md#delivery). Remaining advanced diagramming stays discovery. Each icon ticket has a behavior-specific proposed feature branch; the entire epic must not use a single implementation branch. First ready discovery: YUBU-106. Source normalization and rights review precede affected provider work. No implementation or remote ticket creation occurred as part of this planning extension.

## Proposed template epic

[YUBU-113–117](template-library/delivery-and-verification.md#ticket-sequence) cover expanded gallery, original templates, insertion, specialist discovery and verification. Existing REQ-10/WORK-05 stay implemented; stage-A gallery, original content and insertion are now implemented independently of icon schema work. See template-library/implementation-progress.md for status/evidence; provider/specialist content remains discovery. Detailed branch names live in each ticket; further specialist content/engine work needs separate tickets from the audit outputs.
