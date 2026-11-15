# YUBU-115 — Add an explicit insert-into-current-board workflow

Repository-local ticket · TEMPLATE-EPIC-01 · Stage-A implementation requested; see execution status below.

- Readiness: Implemented stage A; automated checks pass, manual UAT pending.
- Proposed branch: `feat/yubu-115-insert-editable-template-scenes`.
- Requirements: TPL-REQ-04/06 in [template design](../template-library/design.md).
- Dependencies: YUBU-113 seed contract; YUBU-107 for symbol cases.

## Acceptance and handoff

Implement TPL-CT-02 with prevalidated merged candidate, coordinate translation, ID remapping, z-order and capacity checks. First verify command history owns added asset/definition subsets; resolve any gap before exposing insertion. One undo restores the target exactly; failed operations leave no orphan state. Generic insertion need not wait for provider packs.

Verify TPL-TEST-04/06 in [delivery and verification](../template-library/delivery-and-verification.md). Attach actual evidence and update catalog dispositions/readiness before marking complete. Follow existing frontend ownership conventions and split distinct reviewable changes into lowercase `feat: ...` / `fix: ...` commits. Record prerequisite base for stacked branches. No remote issue creation, push, merge or deployment is implied.

## Execution status

Implemented; automated verification recorded in the feature progress log; Carl UAT pending. [Evidence and actual branch stack](../template-library/implementation-progress.md).
