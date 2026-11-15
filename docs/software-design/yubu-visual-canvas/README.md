# Yubu visual canvas — design and SDLC pack

Version 1.0 · 15 November 2026 (Australia/Melbourne) · Completed proposal; implementation has not started.

Yubu will be a personal visual workspace combining structured diagrams and freeform brainstorming on one canvas. The user confirmed **both equally** and **personal use with local saving first, team collaboration later**. The request is to map what is needed; willingness to restart is permission to consider a restart, not a reason to erase existing work.

## Recommendation

Keep this React/TypeScript/Vite repository and replace the prototype editor incrementally behind a single editor boundary. Build a useful local product before accounts or servers. Evaluate a shared canvas engine against both diagramming and whiteboarding before choosing it. Keep Yubu's identity and produce original interface assets; Lucid is the functional reference.

R1 must include shapes, attached connectors, sticky notes, freehand strokes, text, basic images, selection/grouping, undo/redo, multiple local documents, reliable autosave, portable backups, templates, and PNG/SVG export. Cloud accounts, sharing and concurrent editing are R2. Advanced diagram automation, facilitation, AI, integrations and optional commercial administration remain visible in R3+.

## Reading order

1. [Business case and scope](01-business-case.md)
2. [Evidence and restart assessment](00-evidence.md)
3. [Requirements and canonical rules](02-requirements.md)
4. [Experience design](03-experience-design.md)
5. [Architecture, data and contracts](04-technical-design.md)
6. [Implementation slices](05-delivery-plan.md)
7. [Verification and UAT](06-verification-and-uat.md)
8. [Release and operations](07-release-and-operations.md)
9. [Traceability, decisions, risks and pickup](08-handoff-and-registers.md)

## Status and first work

Active build: [implementation progress and ticket branches](implementation-progress.md). The proposal below is the original planning baseline; use the progress record for actual execution status.

Confirmed: combined canvas, personal local-first release, later team collaboration, existing project as candidate foundation. All detailed feature boundaries and numerical targets below are proposals. Carl is the product decision owner; engineering, testing and operational owners are unassigned.

**First ready implementation slice: WORK-01**, a versioned document model, validation and local storage repository, independent of the canvas library. **First discovery slice: WORK-02**, a bounded engine comparison. Editor integration waits for DEC-01. No full-project readiness or production readiness is claimed.

Only documentation was authored. Existing build and lint were run as baseline checks: build passed; lint failed on three conditional React Hook calls. Product/UAT cases are planned, not executed. No code was reset, committed, published or deployed. See [evidence](00-evidence.md) and [readiness review](08-handoff-and-registers.md#readiness-review).
