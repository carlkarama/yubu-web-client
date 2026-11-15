# YUBU-109 — Add reviewed application and LLM brand catalogs

Repository-local ticket · ICON-EPIC-01 · Planning only; no remote issue created.

- Readiness: Discovery needed: per-asset rights/fidelity.
- Proposed branch: `feat/yubu-109-application-and-llm-symbol-packs`.
- Requirements: ICON-REQ-06 in [icon requirements](../icon-library/requirements-and-experience.md).
- Dependencies: YUBU-106; YUBU-107/108 for integration.
- Design: [technical contracts](../icon-library/technical-design.md).

## Result and acceptance

Resolve exact provider asset sources and ambiguous reference marks; preserve colors/aspect/edition and carry notices. Reconcile every proposed CSV row to included, deferred or excluded with rationale. Do not implement provider integrations or substitute generic artwork under a brand name.

## Verification and handoff

ICON-TEST-07 in [verification/release plan](../icon-library/delivery-and-verification.md). Pinned catalog manifests, notices and contact-sheet visual review; omitted candidates recorded.

Keep changes feature-owned under existing frontend conventions. Use multiple focused lowercase `feat: ...` / `fix: ...` commits where there are distinct reviewable changes. Commit only this ticket's scope; compare a stacked branch to its immediate prerequisite and record the base. Do not merge, push, create remote tickets or deploy merely because this local ticket exists. Catalog completion may produce further specifically scoped tickets; do not put a full-catalog epic on one implementation branch.
