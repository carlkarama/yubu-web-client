# YUBU-107 — Add validated definitions and schema-2 symbol persistence/backup/export

Repository-local ticket · ICON-EPIC-01 · Planning only; no remote issue created.

- Readiness: Discovery needed: YUBU-106.
- Proposed branch: `feat/yubu-107-portable-symbol-document-model`.
- Requirements: ICON-REQ-03/04 in [icon requirements](../icon-library/requirements-and-experience.md).
- Dependencies: YUBU-106 normalization contract.
- Design: [technical contracts](../icon-library/technical-design.md).

## Result and acceptance

Implement ICON-CT-01–03 in canonical domain, storage, checkpoints, commands, shared artwork and export. Prove old schema-1 fixtures round trip, new definitions survive catalog removal, corrupt imports fail atomically, rollback retains originals, and stale tabs cannot overwrite migration. Keep the UI minimal until the contract works.

## Verification and handoff

ICON-TEST-03/04/05 in [verification/release plan](../icon-library/delivery-and-verification.md). Reviewed schema/limits, migration fixtures, positive and hostile definition tests, backup/export equivalence evidence.

Keep changes feature-owned under existing frontend conventions. Use multiple focused lowercase `feat: ...` / `fix: ...` commits where there are distinct reviewable changes. Commit only this ticket's scope; compare a stacked branch to its immediate prerequisite and record the base. Do not merge, push, create remote tickets or deploy merely because this local ticket exists. Catalog completion may produce further specifically scoped tickets; do not put a full-catalog epic on one implementation branch.
