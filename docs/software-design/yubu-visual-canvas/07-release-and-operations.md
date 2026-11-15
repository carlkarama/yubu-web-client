# Release, recovery and operations

## Current setup versus proposed setup

Package scripts now include dev/build/lint/preview, unit tests and browser tests. Use Node 22.12+ on a supported Node release; `.nvmrc` selects 22. The verified local runtime is Node 22.23.5 with npm 11.2.0. A fresh lockfile install, build/lint and actual test results are recorded in verification-results.md. No remote CI or deployment has been configured. Dev and production preview use the stable local origin http://127.0.0.1:5173 with strict port selection; isolated browser tests use 4173.

R1 proposed environments: local development with synthetic records; test origin/profile isolated from real personal boards; optional static production HTTPS origin. No backend/secrets needed for R1 content. Hosting account/domain/CSP and a release owner are unassigned. Select a stable origin before daily use: IndexedDB is origin-scoped, so changing protocol/domain/port can make existing records inaccessible from the new URL. Backup/export from old origin before moving.

R2 needs separate identity, database, sync and asset environments with secrets server-side, least-privilege service accounts, costs/alerts and restore access. Concrete setup waits for DEC-04; there is no invented cloud runbook.

## R1 release sequence

1. Preserve dirty prototype work including uncommitted changes; capture any active in-memory board before editor replacement. Do not reset or clean the repository to obtain a baseline.
2. Choose/pin engine after WORK-02 and record third-party license obligations. Resolve current Hook errors in the replacement or retained component; record a supported toolchain pair.
3. Finish R1 slices and execute TEST-01–10/17–21. Review original Yubu branding, privacy/network behavior and bundled resources. Export important personal boards and verify separate-profile restore before adoption.
4. Package immutable hashed static assets and app version; use index cache policy that avoids mixing incompatible bundles. No service worker introduced implicitly. Confirm host serves SPA routes and security headers.
5. Test release candidate at a separate origin using synthetic fixtures: create mixed board, autosave/reload, import/export, denied-storage recovery and no board-content network request. Verify supported-browser matrix and UAT evidence.
6. Go/no-go review checks all R1 gates and release/support ownership. Deployment is a later separately authorized action; this pack does not publish the application.
7. On adoption, show concise local-storage and backup guidance; verify the stable origin and initial personal backup. Preserve previous compatible bundle and migration fixtures.

R1 has no observed persisted legacy schema. Do not invent a migration for volatile prototype state. If user files are discovered, inventory formats and build a tested converter before replacement. For future canonical schema changes, version explicitly, preserve raw records and execute transactional per-document migration with backup before writes. Unsupported future documents stay read-only/recoverable when running an older app.

## Rollback versus recovery

Rollback triggers: reproducible save corruption, inability to restore/export, unsafe imports, broken core interaction or widespread load failures. Stop additional writes in affected version and guide user to backup current data. Static bundle rollback is safe only when it can read the stored schema without downgrading writes. Otherwise publish a compatible repair build or read-only recovery path; never tell users to clear site data as the first troubleshooting step.

Data recovery: retain failed record, load last validated checkpoint as a **new** recovered document, inspect, then export. If browser storage was cleared/evicted, restore user-managed backup in a fresh profile/origin. No server can recover R1 data; app checkpoints share the same failure domain. Proposed recovery target: restore a known valid external backup within 15 minutes in rehearsal. RPO for total device/profile loss is time since last user backup, not a service guarantee. After abrupt crash only the last successful local transaction is recoverable. User can reduce exposure by exporting after important sessions; optional automatic filesystem backup is outside R1.

## Monitoring, support and maintenance

R1: visible pending/save failure/conflict status, local error counters and deliberate content-free diagnostics export. Alert user immediately for failed writes and unsupported/corrupt records. No hosted incident alert channel or content telemetry exists. Local diagnostics are available from editor keyboard help and download only on user action. Proposed diagnostics contain app/schema/browser versions, error code and timestamp; never board name, text, asset or content path. User inspects diagnostics before sharing.

Support entry guidance: note version/browser/storage origin, preserve tab, export unsaved snapshot, check space/permissions, retry or recover copy. Named support owner and contact channel must be assigned before distributing beyond personal use. For a suspected data bug, suspend risky writes, reproduce with synthetic fixture, protect raw records, fix and restore before deleting anything. Do not collect real board contents by default.

Maintenance: review engine/dependency updates regularly, rerun canonical fixtures and TEST-21 for migration-sensitive changes, retain license notices, rotate R2 secrets if applicable, and review backup guidance. Documentation and export version compatibility accompany each schema release. Decommissioning R1 requires exporting all desired documents/assets, confirming restore elsewhere and only then offering explicit local deletion. Canceling host service does not itself migrate local records.

R2 release prerequisites: named operations/on-call ownership, agreed region/retention/privacy model, service availability and RPO/RTO targets, access revocation, audited operator access, encrypted transport/storage, scheduled backups and a demonstrated restore. Determine these through WORK-08; no customer-facing SLA or jurisdictional compliance promise is made here.

## Proposed symbol release and recovery

The [icon release plan](icon-library/delivery-and-verification.md#release-and-operations) adds source/notice review, schema migration backup, version-aware stale-tab protection, offline export checks, immutable catalog maintenance and data-aware rollback. This is follow-on design, not a performed rollout or an alteration to current R1 records.

## Proposed expanded-template release

The [template release plan](template-library/delivery-and-verification.md#release-migration-and-operations) preserves starter IDs, validates original seeds/previews and withholds unsupported content. Generic catalog rollback must retain instantiated boards; schema-changing symbol/specialist templates inherit their data-aware recovery plan. No automatic board replacement or template update migration is proposed.
