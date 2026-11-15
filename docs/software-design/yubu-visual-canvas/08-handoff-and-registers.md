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
| DEC-01 engine | Open; technical owner unassigned, Carl owns license/budget preference | Run WORK-02 before integration. Excalidraw first evaluation candidate, no engine installed/selected. Blocks WORK-03 and subsequent editor slices. |
| DEC-02 code strategy | Proposed; Carl | Reuse repository/toolchain, replace editor incrementally; no destructive reset. |
| DEC-03 local storage/model | Proposed; technical owner unassigned | Adopt canonical IndexedDB repository and portable backup; sufficient concrete contract to start WORK-01. Engine must adapt or explicitly revise contract before integration. |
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

Read README → evidence → requirements/rules → technical contracts → UX → delivery/tests → release. Begin with WORK-01 using proposed domain/local modules, independent of existing Canvas and engine internals. Inputs are BR-01–08, CT-01/02 and TEST-01 / TEST-08 / TEST-09; first deliverable is a tested canonical record and local save/load/backup path with corruption, quota and stale revision cases. Do not overwrite the four modified source files as incidental cleanup. No source changes were made by this pack.

Then run WORK-02, recording exact dependencies/licenses, mixed-scene fidelity and adapter contract changes. Only start WORK-03 after resolving DEC-01 and any incompatible model assumptions. R2 requires DEC-04 and WORK-08; optional SaaS needs DEC-06. Ready foundation work does not require answers to these later questions.

Proposed setup starts from existing package/lockfile; current build works but lint has three failures. Toolchain correction and test runner choice are implementation work, not completed setup. Existing verified paths are linked from evidence; proposed paths are explicitly labeled in technical design. No Jira tickets, live cloud resources, stakeholders or deployments were created.

## Readiness review

- Coverage: business value/alternatives, full capability inventory and release boundaries, actor permissions, canonical rules, measurable proposed NFRs, UX states, architecture/data/contracts, dependency backlog, verification/UAT, release/migration/recovery/support and traceability are documented.
- Scope status: user confirmed combined canvas and personal/local-first; detailed feature set and numerical targets remain proposed. Carl has not approved a purchased engine or cloud provider.
- Implementation status: WORK-01 ready; WORK-02 / WORK-08 / WORK-10–12 discovery; WORK-03–07/09/13 blocked as explicitly recorded. This pack is complete as a connected proposal, not a tested product.
- Consistency: R1 is one scene, one local user, one browser-origin storage boundary, no cloud sharing. Rule definitions are canonical. Tests map to all requirement families; later cases are discovery acceptance outlines. R1 autosave is not a backup and offline editing after load is not offline app launch.
- Verification: baseline commands and limitations are in evidence. Local Markdown links and ID coverage are mechanically checked during pack delivery; Mermaid diagrams are source specifications and have not been visually rendered. No product test execution is represented by those documentation checks.
