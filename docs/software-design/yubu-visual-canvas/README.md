# Yubu visual canvas — design and implementation pack

Version 1.6 · 15 November 2026 (Australia/Melbourne) · Local R1 candidate implemented; formal release acceptance remains pending.

Yubu combines diagrams and brainstorming on one personal canvas, with local saving first and team collaboration reserved for R2. The user authorized R1 implementation from this pack and requested feature-owned frontend code, multiple focused commits, and ticket-sized feature branches.

## Working candidate

The application includes a local board library, editable templates, shapes/connectors, notes/text, freehand drawing, raster images, selection/grouping/alignment, undo/redo, autosave with stale-writer protection, recovery copies, portable editable backups and SVG/PNG export. Native SVG/React was selected after the [engine evaluation](engine-evaluation.md). No cloud service, account system, paid SDK or deployment was introduced.

The original prototype is preserved in commit `7ca6212`. Active source now uses feature ownership described in [frontend conventions](../../../FRONTEND_CONVENTIONS.md). Run instructions are in the [project README](../../../README.md).

## Reading order

1. [Product scope and business case](01-business-case.md)
2. [Historical evidence and current source map](00-evidence.md)
3. [Requirements and canonical rules](02-requirements.md)
4. [Experience design](03-experience-design.md)
5. [Architecture and contracts](04-technical-design.md)
6. [Delivery slices](05-delivery-plan.md)
7. [Verification strategy and UAT](06-verification-and-uat.md)
8. [Release and recovery](07-release-and-operations.md)
9. [Traceability, decisions and developer pickup](08-handoff-and-registers.md)
10. [Actual implementation progress and ticket branches](implementation-progress.md)
11. [Executed verification and remaining gates](verification-results.md)

## Scope and readiness

R1 is implemented as a local candidate. Automated evidence and its limits are recorded separately from manual acceptance. Carl's task-based UAT, manual assistive-technology review, current native-browser coverage and an actual hosting/rollback rehearsal remain release gates. Do not treat the planning baseline, implemented code, automated checks and production sign-off as equivalent.

The original first-ready slice WORK-01 has been implemented. The next useful work is review/UAT of the candidate and the remaining release gates. R2 requires DEC-04 (cloud identity, synchronization and operations); optional commercial work requires DEC-06. Those decisions do not block using the personal candidate locally.

## Proposed icon-library extension

Carl subsequently requested a planning map for placeable diagram icons, using Lucidchart screenshots. The [icon-library pack](icon-library/README.md) refines the library portion of REQ-13 into a proposed local-first feature epic: 165 starter candidates, full AWS/GCP category expansion, UX/data/export/migration contracts and seven repository-local tickets (YUBU-106–112). A [cloud subset is now implemented](icon-library/implementation-progress.md): 305 AWS service entries and 261 current/legacy Google Cloud PNG entries, searchable and portable through existing image assets. ICON-DEC-06 records this bounded decision; generic/application/LLM vector catalogs, resource variants and architecture containers remain planned. Formal release gates remain unchanged.

## Proposed template-library extension

Carl also requested templates using three additional reference screenshots. The [template-library pack](template-library/README.md) specifies an expanded gallery/detail preview, editable new-board creation and explicit insertion into an existing board. Its [inventory](template-library/catalogue.csv) retains the four implemented starters and proposes 25 additions. YUBU-113–117 separate gallery, original content, insertion, specialist discovery and verification; YUBU-113/114/115 now deliver 19 editable stage-A templates; YUBU-116 retains specialist discovery and YUBU-117 records verification/manual gates. Symbol-based scenes depend on the icon extension; generic scenes do not. The [implementation record](template-library/implementation-progress.md) distinguishes delivered behavior, executed checks and later specialist scope.

## Dark mode and infographic shapes

The user requested planning followed by implementation for site/canvas dark mode and missing person/AI-chip/annotation shapes. [Connected scope and contracts](dark-mode/README.md) define DARK-REQ-01–05 and YUBU-127–129, including explicit export backgrounds and backward-compatible storage recovery. [Execution status](dark-mode/implementation-progress.md) records completed local implementation and automated evidence separately from formal release acceptance. Dark is Noir #000000 across site surfaces, panels, canvas and Dark export paper; five original native infographic shapes are available.
