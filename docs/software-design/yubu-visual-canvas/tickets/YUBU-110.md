# YUBU-110 — Add AWS starter services and inventory full AWS expansion

Repository-local ticket · ICON-EPIC-01 · Planning only; no remote issue created.

- Readiness: Discovery needed: archive and rights audit.
- Proposed branch: `feat/yubu-110-aws-architecture-symbol-pack`.
- Requirements: ICON-REQ-06/07 in [icon requirements](../icon-library/requirements-and-experience.md).
- Dependencies: YUBU-106; YUBU-107/108 for integration.
- Design: [technical contracts](../icon-library/technical-design.md).

## Result and acceptance

Pin the official archive; distinguish category/service/resource/container entries. Include reviewed starter nodes, reconcile all screenshot groups and the unobserved remainder, specify remaining catalog tickets from actual archive. Boundary presets reuse non-nested frames with portable corner marks; no implied nested VPC hierarchy.

## Verification and handoff

ICON-TEST-07/08 in [verification/release plan](../icon-library/delivery-and-verification.md). AWS manifest/source ledger, starter/export visual fixtures, category coverage and expansion dispositions.

Keep changes feature-owned under existing frontend conventions. Use multiple focused lowercase `feat: ...` / `fix: ...` commits where there are distinct reviewable changes. Commit only this ticket's scope; compare a stacked branch to its immediate prerequisite and record the base. Do not merge, push, create remote tickets or deploy merely because this local ticket exists. Catalog completion may produce further specifically scoped tickets; do not put a full-catalog epic on one implementation branch.

## Cloud delivery follow-on, 15 November 2026

The [cloud implementation record](../icon-library/implementation-progress.md) records YUBU-110's delivered subset, actual branch/checkpoint and checks. This does not mark the broader original vector/brand/resource/container requirements complete.
