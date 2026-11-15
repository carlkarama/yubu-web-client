# Technical contracts — proposed, not implemented

> Current cloud delivery: [ICON-DEC-06 and implementation](cloud-implementation.md) reuse validated PNG image assets without a schema change. Searchable AWS/Google PNG catalogs are implemented; the vector/symbol-definition contracts below remain future work.

> Version allocation update, 15 November 2026: current schema 2 implements only the finite native infographic shapes in [the dark-mode release](../dark-mode/README.md). All symbol-definition/schema-2 proposals below are unimplemented historical proposals; their eventual implementation must allocate a new schema version and support current v1/v2 recovery. Native Person/AI chip/Line/Bracket/Dashed rectangle are available; provider packs and symbolDefinitions are not.

## Evidence and ownership

Inspected current touchpoints: `src/features/documents/domain/document.ts` (strict schema and integrity), `documents/storage/storedDocument.ts` (raster serialization), `documents/storage/localDocuments.ts` (revisions/checkpoints), `editor/sceneCommands.ts` (geometry/edit rules), `editor/components/SceneArtwork.tsx` (shared artwork), `SceneHitAreas.tsx`, `editor/BoardEditor.tsx`, `editor/components/PropertiesPanel.tsx`, `export/portableBackup.ts`, `export/visualExport.tsx`, and `tests/yubu.spec.ts`. File paths in this section are relative to the repository root. Review all discriminated-union branches before extending: a new renderer alone is insufficient.

Proposed `src/features/symbols/` owns catalog metadata, search, pack UI and immutable curated data. Pure definition types/validation belong to `documents/domain` to avoid domain importing React/UI or a catalog service. Editor owns gestures/history/connectors; export consumes canonical definitions through shared artwork. No parallel scene store. Proposed files follow existing PascalCase components and lowerCamelCase pure modules; existing FRONTEND_CONVENTIONS.md remains applicable.

```mermaid
flowchart LR
  Source[Official asset archives] --> Audit[Build-time audit and normalization]
  Audit --> Packs[Bundled versioned packs]
  Packs --> Library[Local search and insertion]
  Library --> Scene[Canonical scene and definition table]
  Scene --> Store[IndexedDB and checkpoints]
  Scene --> Backup[Self-contained JSON backup]
  Scene --> Artwork[Shared scene artwork]
  Artwork --> View[Canvas]
  Artwork --> Export[SVG and PNG]
```

Source retrieval is a developer maintenance action. There are no provider runtime APIs, credentials, notifications, remote permissions, pagination/rate-limit contracts or background fetch jobs in this feature.

## ICON-CT-01 definition and instance

Propose canonical document schema 2 and portable envelope schema 2 together. Keep raster `assets` unchanged. Add a document-local `symbolDefinitions` table to BoardFile, persisted record and checkpoint payload. Key is the SHA-256 digest of canonical normalized definition content including identity, viewBox, artwork and notices, excluding the digest field itself. Immutable `definitionId` uses that digest; manifest maps pack/asset/edition to it. Deduplicate within a document. Instance fields: existing common geometry fields plus `kind: "symbol"`, `definitionId`, `label`, `labelVisible`, `labelColor`, `labelFontSize`, `tint` (nullable hex), `opacity`. Default label is the definition's display name; default labelVisible true. Validate colors/font/opacity using existing ranges; no unrelated fill/stroke fields for provider art.

Definition fields: `graphicsVersion: 1`, `packId`, `assetId`, `edition`, `displayName`, `viewBox` (four finite numbers, positive dimensions), `colorPolicy: monochrome|preserve`, `artwork`, `provenance` (source URL, source filename, retrieval date, source edition/hash, notice text, terms reference, review record ID), plus digest. Editable labels live on instances, not definitions. Definitions referenced by deleted nodes may be pruned only when no scene, undo/redo entry or checkpoint needs them. History snapshots must restore definitions with the scene; durable snapshots contain their own referenced subset. Separate pack preferences never control rendering.

Artwork union: normalized vector primitives or validated raster bytes. Vector primitives are a closed array/tree of path/rect/circle/ellipse/line/polyline/polygon/groups with bounded numeric transforms, hex/none paints, stroke properties and locally scoped linear gradients. No raw XML, CSS, script, HTML, filters, external references, arbitrary hrefs, images inside vector trees, event attributes or active URLs. Parse and canonicalize path commands/numeric tokens before accepting them. Gradient IDs are generated per instance in SVG export so repeated definitions cannot collide. If source artwork cannot be normalized faithfully, use a reviewed PNG raster variant with original proportions and decode/size validation; never silently strip effects. Exact normalization coverage is the bounded discovery output of YUBU-106.

Proposed additional guards: ≤2,000 referenced definitions/document, ≤1 MiB normalized vector JSON per definition, ≤5 MiB aggregate vector definition bytes, ≤10,000 vector primitives and ≤100,000 path commands/document, nesting ≤8. Retain 20 MiB portable-file cap; symbol raster bytes count toward existing 10 MiB raster/16MP limits. Deduplicate raster bytes by hash. Check cumulative budgets before renderer allocation and perform decode/validation before any transaction. Budget errors identify the violated limit and do not alter the board. These proposed limits require representative asset validation before freezing the schema.

Catalog search interface: `searchCatalog({query, packIds, offset, limit}) -> {total, items}`; local pure function, limit 1–100, stable ordering per UX spec, no implicit remote fetch. Insertion resolves a reviewed definition, validates budgets, adds it if absent, then adds the symbol in one command; failure leaves both unchanged. Repeated explicit insertion is intentional, generating fresh element UUIDs, not an idempotent retry. Display alias/description live in the catalog index, not necessary for portable rendering.

## ICON-CT-02 rendering and geometry

Use contain-fit inside the icon box from ICON-BR-02. The label band is below the icon with an 8-unit gap, wrapped using existing text layout; it contributes to selection/export bounds and collision-aware distribution, but connectors use the icon boundary. Single source of transforms must serve hit testing, connector anchors, rotated full bounds and SVG/PNG export. Properties expose label visibility/font/color, size, rotation and allowed tint; provider colors remain preserved. Update element-list names, frame membership, copying, capacity checks and exhaustive type switches. Do not fetch artwork during export. A frame preset's optional corner mark is a referenced definition with the same portability rules; title remains frame text. Frame bounds, not its corner mark, determine selection. Proposed schema-2 Frame adds `cornerDefinitionId: string|null`; migrate old frames with null, validate non-null references against the same definition table, and include these references in deduplication, history, backup and garbage collection. A frame corner is decorative and not separately connectable.

## ICON-CT-03 migration and recovery

Existing strict schema-1 apps reject new kinds; writing symbols under version 1 is incompatible. The schema-2 reader accepts genuine version-1 documents/backups, validates them through the unchanged legacy validator, then adds an empty definition table. Do not rewrite all documents at startup. On first successful write, migrate atomically with expected revision, preserving an untouched version-1 recovery record until export/recovery is confirmed. Create an editable pre-migration backup; if browser storage cannot retain it, require a successful user download or cancel migration without losing the open original. Test interrupted migration and quota failures. Imported v1 files retain existing fresh-ID semantics; source files are never modified.

A stale schema-1 tab must not overwrite a migrated record: transaction revision checks and version-aware read errors remain mandatory. New documents use version 2 after rollout. No lossy schema-1 downgrade export; explain incompatibility. Rollback means run compatible code and retain v2 data, or restore the pre-migration v1 copy as a separate board with clear loss-of-new-edits explanation. Never point old code at v2 records and pretend a code rollback restores data.

On v2 import, validate envelope/file budgets, full definition grammar/digests, instance references and canonical geometry before committing. Remap element/connector/raster IDs as today; retain content-addressed definition identity. Reject hash mismatch, unknown grammar version, dangling definitions, invalid paints or malicious markup atomically. Deduplicate only identical content. Imported provenance is descriptive untrusted data; it never grants publication into Yubu's bundled catalog or creates external requests. Unknown metadata cannot become JSX or innerHTML. Continue interpreted Zod validation through the existing shared module and retain the current CSP.

## Decisions

| ID | Options and recommendation | Status / revisit |
|---|---|---|
| ICON-DEC-01 | Curated local definitions vs CDN vs new editor: local definitions fit current offline/privacy/export architecture. | Proposed; change only for a demonstrated use case |
| ICON-DEC-02 | Raw SVG vs normalized vector/raster union: recommend safe union and build-time normalization. | Discovery needed: asset-fidelity fixtures in YUBU-106 |
| ICON-DEC-03 | Reference-only backups vs embedded definitions: embed used immutable definitions; schema 2 migration required. | Proposed technical contract; freeze after discovery |
| ICON-DEC-04 | All packs at once vs staged: recommend generic foundation, reviewed brand/provider starters, then full catalog expansion. | Carl product decision; does not block audit |
| ICON-DEC-05 | Current vs legacy provider art: current for new insertion, explicit legacy editions when justified, never auto-replace saved artwork. | Proposed; exact editions and individual rights reviews unresolved |
