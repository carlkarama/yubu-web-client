# YUBU-114 — Author stage-A editable template scenes

Repository-local ticket · TEMPLATE-EPIC-01 · Stage-A implementation requested; see execution status below.

- Readiness: Implemented stage A; automated checks pass, manual UAT pending.
- Proposed branch: `feat/yubu-114-original-diagram-and-workshop-templates`.
- Requirements: TPL-REQ-05 in [template design](../template-library/design.md).
- Dependencies: Existing primitives; YUBU-113 for gallery integration.

## Acceptance and handoff

Create original stage-A additions from the CSV, with immutable metadata/seeds, matching previews, structural checklists and content review. Keep org/mind layouts fixed and editable; do not imply automatic layout, validated assessment or interactive wireframes. Preserve existing four IDs. Each included item must pass the content rubric.

Verify TPL-TEST-05 in [delivery and verification](../template-library/delivery-and-verification.md). Attach actual evidence and update catalog dispositions/readiness before marking complete. Follow existing frontend ownership conventions and split distinct reviewable changes into lowercase `feat: ...` / `fix: ...` commits. Record prerequisite base for stacked branches. No remote issue creation, push, merge or deployment is implied.

## Execution status

Implemented; automated verification recorded in the feature progress log; Carl UAT pending. [Evidence and actual branch stack](../template-library/implementation-progress.md).
