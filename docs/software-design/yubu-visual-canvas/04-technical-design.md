# Architecture, data and interface design

This is the original proposed design. Implementation decisions and contract adjustments are recorded in [engine evaluation](engine-evaluation.md) and [implementation progress](implementation-progress.md); those records supersede the affected proposals below. R1 is a static web application with browser persistence, not a frontend backed by a hidden service.

## Boundaries and ownership

```mermaid
flowchart TB
  subgraph Browser[Browser profile and origin]
    Shell[Yubu home, editor UI and dialogs]
    Commands[Validated document commands and history]
    Adapter[Editor engine adapter]
    Repo[Local document repository]
    DB[(IndexedDB documents, assets, checkpoints)]
    Shell --> Commands
    Commands <--> Adapter
    Commands --> Repo
    Repo --> DB
    Shell --> Files[Portable JSON and SVG/PNG download]
  end
  Host[Static asset host] --> Shell
  UserFile[Untrusted imported file] --> Validate[Limits, decode and schema validation]
  Validate --> Commands
  Cloud[R2 identity, authorized API and sync gateway]
  Commands -. Future cloud repository .-> Cloud
```

The host serves app bundles only in R1. User content is not sent to it. Import parser and raster decoder are trust boundaries. Browser-origin storage is durable working storage subject to browser eviction/user clearing, not backup. Do not use a third-party image/font fetch path for document content.

Implemented ownership follows [frontend conventions](../../../FRONTEND_CONVENTIONS.md): documents/domain owns canonical data and validation; documents/storage owns IndexedDB and binary conversion; editor owns scene commands/history, input, artwork and properties; templates and export own their respective workflows; app owns composition/recovery routing. Old Canvas/Section/Toolkit/store/types are preserved in Git and replaced in the active source.


Keep transient selection/tool/viewport state separate from authoritative document state. Zustand may hold UI state; it must not mirror a second mutable copy of engine scene data. Use validated transactions as the persistence boundary. If an engine owns its scene internally, adapter must translate a complete committed transaction to/from the canonical model without loss. A failed engine round-trip disqualifies that adapter or requires revising this decision before build.

## Architecture decisions

| ID | Status | Options and proposed choice | Consequences / revisit |
|---|---|---|---|
| DEC-01 | Selected native SVG/React for R1; see engine-evaluation.md for evidence and contract adjustments | Compare Excalidraw, tldraw and React Flow with the exact mixed-board fixture. Start evaluation with Excalidraw for permissive project license and broad tools; tldraw for combined-canvas fit subject to licensing; React Flow if structured diagram needs dominate results. No final engine selected. | WORK-02 must prove clean geometry, sticky notes, bound labels, freehand, custom UI, accessible controls, storage/export fidelity, current React compatibility, license and future sync path. Engine integration blocked until recorded. |
| DEC-02 | Implemented | Incrementally replace editor in existing repository; alternatives extend cards or new project | Preserve all dirty work; engine branch should be reviewable. Revisit only for demonstrated stack incompatibility. |
| DEC-03 | Implemented; see CT-01 and engine-evaluation.md | IndexedDB scene + binary raster bytes, versioned JSON backup; Blobs are reconstructed at the storage boundary | One transaction per save, revision compare-and-set. Do not store only engine JSON with no escape path. Revisit if spike cannot make lossless adapter. |
| DEC-04 | Deferred until R2 | Managed collaboration versus owned WebSocket/CRDT service; identity/hosting/region/retention/recovery budget unchosen | No provider schema pretended final. R2 cloud work blocked by this decision; local work unaffected. |
| DEC-05 | User-confirmed direction; detailed boundaries proposed | Personal combined canvas first, teams later | Both modes gate R1; additions to R1 must update requirements, tests and release gates. |
| DEC-06 | Deferred optional track | Public SaaS, private team tool or personal product | No billing/account administration in R1; commercial feature design waits for product choice. |

Primary technical support: [React Flow](https://reactflow.dev/learn/advanced-use/whiteboard) documents node-editor orientation and whiteboard extensions; [Excalidraw](https://github.com/excalidraw/excalidraw) lists its tools and MIT license; [tldraw](https://tldraw.dev/community/license) documents production licensing. [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) supports the proposed transactional storage. These facts inform the recommendations; the engine-fit conclusion remains untested.

## Canonical model and lifecycle

R1 uses one scene per document. No workspace/account IDs until R2. UUIDs are stable across normal saves. All optionality is explicit below; renderer caches, selection, camera and undo stacks are excluded from portable scene data.

| Entity | Required fields and semantics |
|---|---|
| Document | `id: UUID`, `schemaVersion: 1|2`, `name: string`, `revision: integer >=0`, `createdAt/updatedAt: UTC string`, `status: active|trashed`, `scene: Scene`; `trashedAt: UTC string|null` |
| Scene | `elements: Element[]`, `connectors: Connector[]`; arrays ordered by stable ID for serialization; visual stacking uses zIndex then ID |
| Element common | `id`, `kind`, `x/y/width/height: finite number`, `rotation: number`, `zIndex: integer`, `parentFrameId: UUID|null`; constraints BR-01/02 |
| Shape | kind `shape`, shape `rectangle|ellipse|diamond`, `text: string`, `style: Style` |
| Note / text | kind `note|text`, `text: string`, `style: Style`; plain text; multiline preserved |
| Stroke | kind `stroke`, `points: [x,y,pressure][]` relative to element origin, pressure finite in [0,1], ≥2 points; `style: Style` |
| Image | kind `image`, `assetId: UUID`, `altText: string`; decoded raster in Asset |
| Frame | kind `frame`, `title: string`, `style: Style`; parentFrameId must be null; membership derived from other elements, not duplicated children arrays |
| Style | `fill/stroke/textColor: #RRGGBB`, `strokeWidth: 0..16`, `fontSize: 8..96`, `opacity: 0..1`; values finite; R1 fixed bundled sans-serif, left aligned, no arbitrary font URL |
| Connector | `id`, `sourceId/targetId: UUID`, `sourceAnchor/targetAnchor: [u,v]` where u,v in [0,1] and at least one coordinate 0 or 1; `route: straight|elbow`, `label: string`, `arrowEnd: none|target|both`, `style: Style`, `zIndex` |
| Asset | `id`, `mime: image/png|image/jpeg|image/webp`, `byteLength`, `pixelWidth/pixelHeight`, `blob` in memory; `bytes: ArrayBuffer` in DB; base64 in backup; immutable, replaced by new ID |
| Checkpoint | `documentId`, `revision`, `schemaVersion`, `createdAt`, complete scene/document copy and referenced asset IDs; keep latest two successful versions with complete document-local binary assets |
| UI session | `documentId`, viewport `{x,y,zoom}`, selected IDs, active tool, local undo state; only viewport may persist separately, never increments document revision |

Rotation is supported on shapes, notes, text, strokes and images. Frame rotation controls remain fixed at zero because children use world coordinates. No frame nesting, cross-document connectors or missing asset references are accepted. Empty scenes are valid. Checkpoints and each document contain their own referenced image bytes, so deleting those records releases their asset ownership; no separate asset GC service exists. Downloaded backups remain outside app deletion control.

## CT-01 Implemented local repository contract

The public in-process API is [localDocuments.ts](../../../src/features/documents/storage/localDocuments.ts). It replaces the proposed separate lifecycle methods with one revision-aware write operation:

- `listDocuments()` returns validated complete files sorted by updated time descending, ID ascending. Home filters status and name locally; personal-library cursor paging was not introduced. `listDocumentIssues()` separately reports unreadable records so they are not silently hidden.
- `loadDocument(id)` returns a validated document plus Blob assets, including trashed records for lifecycle/recovery. The writable editor requires active status. Missing, corrupt and unsupported data are never replaced with a blank board.
- `writeDocument(file, create=false)` validates the complete input, encodes referenced raster bytes before starting the transaction, and compares `file.document.revision` inside a read-write transaction. Creation rejects an existing ID and starts revision 1; updates reject a missing ID or stale revision. Scene/assets/current checkpoint commit atomically. Metadata changes, trash and restore use this same protocol. Trashed contents cannot be edited through a metadata change.
- `deleteDocument(id, expectedRevision)` requires the current trashed record and deletes its document/checkpoints. Repeating a deletion of an already missing ID succeeds; a stale revision or active record fails.
- `recoverDocument(id)` reads the latest two checkpoints, chooses a valid one and creates an independently identified recovery copy. It never overwrites the damaged source. `loadRawRecord(id)` supports explicit raw diagnostic recovery download.

[storedDocument.ts](../../../src/features/documents/storage/storedDocument.ts) serializes assets as ArrayBuffer bytes and reconstructs Blobs on reads. It also accepts earlier Blob-backed records. This was required by an observed WebKit `UnknownError` while preparing Blob/File data for IndexedDB. The byte-storage change did not require migration. The subsequent [dark/native-shape extension](dark-mode/README.md) reads schema 1/2, creates new boards as 2, and retains an atomic original v1 checkpoint on promotion.

DocumentError codes include VALIDATION, NOT_FOUND, ALREADY_EXISTS, CONFLICT, QUOTA, UNAVAILABLE, CORRUPT and UNSUPPORTED_VERSION. Saves are serialized; later edits remain dirty until their own acknowledged commit. The pending operation gets a slow-save message after five seconds and is not assumed canceled. Failed writes retain the draft and allow backup/retry. BroadcastChannel refreshes clean tabs or makes dirty tabs read-only; the revision comparison remains authoritative without notifications. Automatic refresh rechecks cleanliness after loading so a newly started edit is not overwritten.

Session history is not persisted. A return to the saved scene via undo restores the saved status. Raw record recovery files preserve bytes but are not normal editable imports. All schemas use shared/lib/schemaValidation.ts, which disables JIT/eval probing before construction for strict CSP compatibility. Local diagnostics contain event names, counts, timestamps, timings and app/browser versions; they exclude document content. Optional diagnostics failure never affects the content transaction.

## CT-02 Portable backup contract

Project filename `.ybx`, MIME `application/json`. The extension wraps the existing portable JSON format without a schema change; older `.yubu.json` backups remain importable. Editor **Save project**, library **Save project (.ybx)** and the editable export option all download this self-contained project file. Open it with **Import board**. Envelope: `format: "yubu"`, `schemaVersion: 1|2` (must match document), `exportedAt`, `document` (canonical model), `assets: [{id,mime,byteLength,pixelWidth,pixelHeight,dataBase64}]`. No URLs, scripts or engine callbacks. Validate file bytes before JSON parse, decoded asset sizes, object schema, uniqueness and all references before any write. Invalid base64/decoded image fails the entire import. Export captures one consistent scene snapshot, including all referenced assets and no orphans. Unsaved recovery snapshots use document revision 0 to avoid presenting draft contents as an acknowledged saved revision. Import always creates an independent active document, resets revision to 1 through create, generates new element/connector/asset IDs and remaps bindings. Unsupported future schema is rejected with version explanation. Existing portable schema migrations require fixtures before release; no partial import or unknown-field round-trip promise.

Small fixture example (no assets; omitted scene content is deliberately empty):

```json
{
  "format": "yubu",
  "schemaVersion": 1,
  "exportedAt": "2026-11-15T05:00:00Z",
  "document": {
    "id": "230a3ebe-f901-4ddc-b9bf-c8a739bac06e",
    "schemaVersion": 1,
    "name": "Mixed planning",
    "revision": 3,
    "createdAt": "2026-11-15T04:00:00Z",
    "updatedAt": "2026-11-15T05:00:00Z",
    "status": "active",
    "trashedAt": null,
    "scene": {"elements": [], "connectors": []}
  },
  "assets": []
}
```

## CT-03 Editor adapter boundary

The original imperative adapter proposal is implemented declaratively: BoardEditor/useBoardSession own committed commands and history, CanvasSurface owns transient gestures/camera, SceneArtwork renders the canonical scene, SceneHitAreas memoizes selection geometry, and visualExport shares the artwork. There is no separate engine-native durable store or imperative mount wrapper. Transient pointer updates must not become independent persisted/history steps. Adapter declares supported kinds and style capabilities; unsupported elements cannot silently disappear. Engine native fields may be cached privately, but canonical content must round-trip without them. WORK-02 must revise this boundary if the engine cannot honor it.

## CT-04 R2 cloud boundary — discovery contract only

Proposed identity + authorized metadata API + authenticated document sync gateway + relational grants/comments + object storage snapshots/assets. No provider or SDK approved. Every connection/subscription/mutation checks tenant/document role; unguessable IDs are not authorization. Presence expires and is not a durable scene element. Invites are single-use/time-limited, accepted by intended verified identity. Asset access uses authorized short-lived fetches. Revoke closes subscriptions and rejects queued writes after reauthentication; offline copies already downloaded cannot be recalled.

Evaluate Yjs or engine-native synchronization, not both as competing authoritative stores. [Yjs](https://docs.yjs.dev/) provides shared types; [origin-scoped undo](https://docs.yjs.dev/api/undo-manager) can support local-user undo. Application must still decide conflict granularity, deleted-element tombstones, permissions during offline periods, snapshot restore and backup retention. R2 upload requires explicit consent, idempotency key per migration, checksum reconciliation and retention of local original. Actual API payloads, pagination, rate limits, deployment and operational guarantees are blocked by DEC-04 and WORK-08; no developer should implement from CT-04 alone.

## Proposed symbol extension contracts

The original schema-1 contracts remain a historical R1 baseline; current native-shape schema 2 is defined in the [dark-mode extension](dark-mode/README.md). [ICON-CT-01–03](icon-library/technical-design.md) propose a future version (the original schema-2 allocation is superseded by the native-shape release), document-local immutable definitions, bounded safe graphics, shared rendering/export and explicit v1 migration/recovery. The extension does not permit arbitrary SVG import or weaken R1 CSP. ICON-DEC-01–05 govern this proposal independently of existing DEC IDs.

## Expanded template contracts — stage A implemented

[TPL-CT-01/02](template-library/design.md#tpl-ct-01-catalog-and-ownership) specify immutable local metadata/seeds, preview digests, ID remapping, independent board creation and atomic asset-aware insertion. Generic template expansion adds no board schema fields. Symbol/specialist content must use its own compatible versioned domain contracts; never insert unknown fields into strict R1 records.

## Current cloud catalog extension

[ICON-DEC-06](icon-library/cloud-implementation.md) delivers original provider PNGs through the existing v1/v2 image/asset contracts. Catalog entries are metadata and local image bytes, not executable SVG or new scene kinds. Repeated exact artwork shares an asset within a document. Weak byte/data-URI caches at raster storage boundaries preserve offline WebKit reads/rendering while persisted records still contain ArrayBuffer bytes; untrusted raster validation retains size/header/real decode checks. Broader vector definitions require a future version and remain proposed.
