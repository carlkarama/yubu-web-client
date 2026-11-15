# Traceability, decisions, risks and developer pickup

## Traceability

Canonical rules live only in [requirements](02-requirements.md). Technical contracts implement them; UI/tests reference them. This matrix accounts for every functional requirement, outcome and nonfunctional family. R3+ links identify discovery, not a hidden promise of readiness.

| Outcome | Requirements | Design | Work | Verification | Release |
|---|---|---|---|---|---|
| OBJ-01 | REQ-01 / REQ-10 | Home/templates; CT-01/02 | WORK-01 / WORK-05 | TEST-01 / TEST-10 | R1 |
| OBJ-01 | REQ-02 / REQ-03 / REQ-06 | Editor; BR-01/02; CT-03; DEC-01 | WORK-02 / WORK-03 | TEST-02 / TEST-03 / TEST-06 | R1 |
| OBJ-01 | REQ-04 / REQ-05 / REQ-07 | Mixed canvas; BR-03/07; CT-03 | WORK-04 | TEST-04 / TEST-05 / TEST-07 | R1 |
| OBJ-02 | REQ-08 | Saving/recovery; BR-04/05; CT-01; DEC-03 | WORK-01 / WORK-05 | TEST-08 / TEST-21 | R1 |
| OBJ-02 / OBJ-03 | REQ-09 | Backup/export; CT-02/03 | WORK-01 / WORK-06 | TEST-09 | R1 |
| OBJ-04 | REQ-11 / REQ-12 | R2 share/comments/history; CT-04; DEC-04 | WORK-08 / WORK-09 | TEST-11 / TEST-12 | R2 |
| OBJ-01 / OBJ-03 | REQ-13 | Advanced diagram discovery | WORK-10 | TEST-13 | R3+ |
| OBJ-01 / OBJ-04 | REQ-14 | Facilitation/presentation discovery | WORK-11 | TEST-14 | R3+ |
| OBJ-01 / OBJ-04 | REQ-15 | Integration/AI discovery | WORK-12 | TEST-15 | R3+ |
| OBJ-04 (commercial hypothesis) | REQ-16 | DEC-06 commercial discovery | WORK-13 | TEST-16 | Optional |
| OBJ-01 / OBJ-02 / OBJ-03 | NFR-01 / NFR-02 / NFR-07 | Storage/adapter/migration; release recovery | WORK-01 / WORK-02 / WORK-07 | TEST-08 / TEST-17 / TEST-21 | R1 |
| OBJ-01 / OBJ-03 | NFR-03 / NFR-04 | Element list/responsive/keyboard | WORK-03 / WORK-04 / WORK-07 | TEST-18 / TEST-19 | R1 |
| OBJ-02 / OBJ-04 | NFR-05 / NFR-06 | Import trust boundary/local privacy | WORK-01 / WORK-06 / WORK-07 | TEST-09 / TEST-19 / TEST-20 | R1; extend R2 |

## Assumptions and open decisions

Confirmed decisions and options are in [architecture decision register](04-technical-design.md#architecture-decisions); do not interpret recommendations as approval.

| Item | Status / owner | Recommendation and effect |
|---|---|---|
| DEC-01 engine | Selected and implemented | Native SVG/React; see engine-evaluation.md and the mixed qualification/performance evidence. No paid SDK commitment. |
| DEC-02 code strategy | Implemented | Repository/toolchain retained, prototype preserved in Git, active editor replaced incrementally. |
| DEC-03 local storage/model | Implemented | Canonical IndexedDB records with binary image bytes/checkpoints and portable JSON; earlier Blob records remain readable. |
| DEC-04 cloud model | Open/deferred; owner unassigned | Resolve identity/sync/hosting/region/retention/operating cost at WORK-08. Blocks R2 implementation, not R1. |
| DEC-05 release direction | Combined + personal/local-first confirmed by user; detailed R1 contents proposed | No diagram-only MVP. Teams deferred. |
| DEC-06 commercial product | Unresolved; Carl | Defer subscriptions/admin until intended audience/business model is chosen; blocks optional WORK-13 only. |
| ASM-01 personal tasks | Unvalidated; Carl | Assumed flowchart + brainstorm + system design are representative. Verify through UAT; replace fixtures if actual needs differ. |
| ASM-02 existing data | No durable data observed; owner unassigned | Check active tabs and external backups before code replacement; source types alone do not prove existing user data. |
| ASM-03 limits/targets | Proposed; Carl + technical owner unassigned | Capacity, supported viewport and acceptance times are planning targets, validate on recorded device. Changes must update BR/NFR/tests consistently. |
| ASM-04 parity definition | Unbounded; Carl | Later prioritization must choose diagram families/import formats and facilitation workflows. Full Lucid parity is not an estimated deliverable. |

## Risk register

Likelihood is qualitative judgment from inspected scope, not incident statistics. Owners remain unassigned unless explicitly known.

| ID | Risk / impact and basis | Mitigation / contingency | Owner / status |
|---|---|---|---|
| RISK-01 | High scope expansion risk: Lucid spans multiple mature capability families; all-at-once work delays usable product | Combined R1 with explicit later inventory; revisit after personal task evidence | Carl / open |
| RISK-02 | High data-loss impact: volatile prototype, browser clearing/eviction and failed saves | CT-01 revisions/checkpoints, honest status, portable backups and separate-profile restore; no false cloud recovery promise | Unassigned / open |
| RISK-03 | Medium engine mismatch likelihood, high rework impact: both structured connectors and freehand must coexist | WORK-02 fixture/adapter/license spike; reject dual independent scenes; revise model only with traceable decision | Unassigned / open |
| RISK-04 | Medium persistence race likelihood, high lost-work impact: two tabs can edit same board | Expected revisions and dirty-tab recovery; TEST-08; never automatic overwrite | Unassigned / open |
| RISK-05 | Medium compatibility risk: existing Node/npm warning and conditional Hooks | Pin toolchain, fix/replace Hook pattern, run build/lint and browser suite before release | Unassigned / observed baseline issue |
| RISK-06 | Medium import/media abuse likelihood, high safety/memory impact | Strict schema/size/decode limits, no HTML/URL execution, atomic import and fault cases | Unassigned / open |
| RISK-07 | Medium license/cost uncertainty: SDK production terms differ | DEC-01 records exact version/license and approval/entitlement evidence if needed; permissive alternative if unsuitable | Carl + technical owner unassigned / open |
| RISK-08 | High R2 complexity: merging, offline deletion, local undo and grant revocation interact | WORK-08 cloud/security prototype with concrete conflict policy before WORK-09 | Unassigned / deferred R2 |
| RISK-09 | Medium perf/accessibility gap: visual interaction libraries don't establish usable keyboard workflows automatically | Element list, keyboard connector/property operations, benchmark and manual AT checks; reject inaccessible core engine path | Unassigned / open |
| RISK-10 | Medium unknown personal fit: no validated problem or market evidence | Mixed-board UAT and explicit gaps before commercialization | Carl / open |

## Developer pickup

The current local candidate is on `feat/yubu-105-portable-backups-and-verification`, which includes all five stacked ticket branches. Read the pack index → implementation-progress.md → verification-results.md → technical contracts/requirements before extending it. Source paths and historical evidence are in 00-evidence.md; setup is in the project README.

WORK-01–06 are implemented and covered by the executed evidence. The next action is Carl's UAT and the remaining manual/current-native-browser release gates, not a new implementation of the foundations. Keep the reference fixture, storage compatibility and failure recovery tests when changing the model or renderer. Do not reset the browser database as a troubleshooting shortcut.

R2 implementation still needs DEC-04 (identity/sync provider, exact API contracts, migration and operations); optional commercial work needs DEC-06. Neither is a blocker to evaluating the local personal candidate. Future work should preserve canonical IDs, origin/backup behavior and revision compare-and-set.

## Readiness review

Coverage: scope, UX, canonical rules, architecture/data, implementation branches, verification/UAT, release/recovery/support and traceability are connected. R1 code is implemented; the detailed evidence is separated from plans. The canonical scene has one durable owner; UI/camera/gesture/history state is transient. Raster bytes are stored transactionally and reconstructed as Blob assets; checkpoints retain the latest two complete revisions.

Actual checks: clean lockfile install, TypeScript/production build, lint, 21 unit tests, 42 functional browser scenarios and the reference performance benchmark passed. Current native-browser coverage, manual assistive-technology review, Carl's UAT and hosting rehearsal remain pending. Later TEST-11–16 were not run. No remote tickets, cloud resources, external messages, push or deployment was performed.

Documentation links/IDs are checked separately from application behavior. Mermaid remains source documentation and was not visually rendered. The local candidate is ready for review and personal evaluation; production acceptance has not been asserted.

## Proposed icon-library handoff

REQ-13's library sub-scope → ICON-OBJ-01 → ICON-REQ-01–08 → ICON-CT-01–03 → YUBU-106–112 → ICON-TEST-01–09 is maintained in the [extension traceability and registers](icon-library/delivery-and-verification.md#traceability-and-pickup). Its decisions and risks use ICON namespaces to preserve all existing IDs. First ready discovery is YUBU-106. Asset terms/normalization block affected catalog readiness; stage selection remains Carl's product decision. No icon implementation evidence is claimed.

## Proposed template handoff

REQ-10 expansion / relevant REQ-13 specialty → TPL-OBJ-01 → TPL-REQ-01–07 → TPL-CT-01/02 → YUBU-113–117 → TPL-TEST-01–07 is recorded in the [template traceability](template-library/delivery-and-verification.md#traceability-and-readiness). Decision/risk definitions live in template design under TPL namespaces. YUBU-113/114/115 are implemented; read template-library/implementation-progress.md for evidence and remaining release gates. Continue specialist discovery separately and preserve icon dependencies.
