# YUBU-112 — Verify mixed boards and rehearse the symbol release

Repository-local ticket · ICON-EPIC-01 · Planning only; no remote issue created.

- Readiness: Dependency pending: chosen release tickets.
- Proposed branch: `feat/yubu-112-verify-portable-symbol-release`.
- Requirements: ICON-REQ-01–08 in [icon requirements](../icon-library/requirements-and-experience.md).
- Dependencies: YUBU-107/108 plus every pack selected for release.
- Design: [technical contracts](../icon-library/technical-design.md).

## Result and acceptance

Run the planned matrix below with exact builds/browsers and fixtures. Rehearse migration/quota/rollback, cold-profile backup restoration, catalog-unavailable rendering, hostile files, keyboard/manual AT, performance and no external requests. Update traceability and release notes with actual evidence and any withheld packs.

## Verification and handoff

ICON-TEST-01–09 in [verification/release plan](../icon-library/delivery-and-verification.md). Executed report, remaining risks, Carl task UAT and explicit go/no-go. No automatic production sign-off.

Keep changes feature-owned under existing frontend conventions. Use multiple focused lowercase `feat: ...` / `fix: ...` commits where there are distinct reviewable changes. Commit only this ticket's scope; compare a stacked branch to its immediate prerequisite and record the base. Do not merge, push, create remote tickets or deploy merely because this local ticket exists. Catalog completion may produce further specifically scoped tickets; do not put a full-catalog epic on one implementation branch.

## Cloud delivery follow-on, 15 November 2026

The [cloud implementation record](../icon-library/implementation-progress.md) records YUBU-112's delivered subset, actual branch/checkpoint and checks. This does not mark the broader original vector/brand/resource/container requirements complete.
