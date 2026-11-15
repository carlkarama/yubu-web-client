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

Proposed code ownership: `src/features/documents/` for Home/lifecycle; `src/features/editor/` for tools/properties/engine adapter; `src/domain/document/` for types, validators, commands and migrations; `src/infrastructure/local/` for IndexedDB/assets/checkpoints; `src/features/templates/` for versioned seeds; `src/features/export/` for portable and visual serializers. These paths do not exist yet. Existing entry points are App.tsx/main.tsx; replacement touchpoints are Canvas.tsx/Section.tsx/Toolkit.tsx/store.ts/types/index.ts (EV-02–06).

Keep transient selection/tool/viewport state separate from authoritative document state. Zustand may hold UI state; it must not mirror a second mutable copy of engine scene data. Use validated transactions as the persistence boundary. If an engine owns its scene internally, adapter must translate a complete committed transaction to/from the canonical model without loss. A failed engine round-trip disqualifies that adapter or requires revising this decision before build.

## Architecture decisions

| ID | Status | Options and proposed choice | Consequences / revisit |
|---|---|---|---|
| DEC-01 | Selected native SVG/React for R1; see engine-evaluation.md for evidence and contract adjustments | Compare Excalidraw, tldraw and React Flow with the exact mixed-board fixture. Start evaluation with Excalidraw for permissive project license and broad tools; tldraw for combined-canvas fit subject to licensing; React Flow if structured diagram needs dominate results. No final engine selected. | WORK-02 must prove clean geometry, sticky notes, bound labels, freehand, custom UI, accessible controls, storage/export fidelity, current React compatibility, license and future sync path. Engine integration blocked until recorded. |
| DEC-02 | Recommendation | Incrementally replace editor in existing repository; alternatives extend cards or new project | Preserve all dirty work; engine branch should be reviewable. Revisit only for demonstrated stack incompatibility. |
| DEC-03 | Proposal sufficient for WORK-01 | IndexedDB canonical scene + raster blobs, versioned JSON backup; alternative localStorage insufficient for planned asset model | One transaction per save, revision compare-and-set. Do not store only engine JSON with no escape path. Revisit if spike cannot make lossless adapter. |
| DEC-04 | Deferred until R2 | Managed collaboration versus owned WebSocket/CRDT service; identity/hosting/region/retention/recovery budget unchosen | No provider schema pretended final. R2 cloud work blocked by this decision; local work unaffected. |
| DEC-05 | User-confirmed direction; detailed boundaries proposed | Personal combined canvas first, teams later | Both modes gate R1; additions to R1 must update requirements, tests and release gates. |
| DEC-06 | Deferred optional track | Public SaaS, private team tool or personal product | No billing/account administration in R1; commercial feature design waits for product choice. |

Primary technical support: [React Flow](https://reactflow.dev/learn/advanced-use/whiteboard) documents node-editor orientation and whiteboard extensions; [Excalidraw](https://github.com/excalidraw/excalidraw) lists its tools and MIT license; [tldraw](https://tldraw.dev/community/license) documents production licensing. [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) supports the proposed transactional storage. These facts inform the recommendations; the engine-fit conclusion remains untested.

## Canonical model and lifecycle

R1 uses one scene per document. No workspace/account IDs until R2. UUIDs are stable across normal saves. All optionality is explicit below; renderer caches, selection, camera and undo stacks are excluded from portable scene data.

| Entity | Required fields and semantics |
|---|---|
| Document | `id: UUID`, `schemaVersion: 1`, `name: string`, `revision: integer >=0`, `createdAt/updatedAt: UTC string`, `status: active|trashed`, `scene: Scene`; `trashedAt: UTC string|null` |
| Scene | `elements: Element[]`, `connectors: Connector[]`; arrays ordered by stable ID for serialization; visual stacking uses zIndex then ID |
| Element common | `id`, `kind`, `x/y/width/height: finite number`, `rotation: number`, `zIndex: integer`, `parentFrameId: UUID|null`; constraints BR-01/02 |
| Shape | kind `shape`, shape `rectangle|ellipse|diamond`, `text: string`, `style: Style` |
| Note / text | kind `note|text`, `text: string`, `style: Style`; plain text; multiline preserved |
| Stroke | kind `stroke`, `points: [x,y,pressure][]` relative to element origin, pressure finite in [0,1], ≥2 points; `style: Style` |
| Image | kind `image`, `assetId: UUID`, `altText: string`; decoded raster in Asset |
| Frame | kind `frame`, `title: string`, `style: Style`; parentFrameId must be null; membership derived from other elements, not duplicated children arrays |
| Style | `fill/stroke/textColor: #RRGGBB`, `strokeWidth: 0..16`, `fontSize: 8..96`, `opacity: 0..1`; values finite; R1 fixed bundled sans-serif, left aligned, no arbitrary font URL |
| Connector | `id`, `sourceId/targetId: UUID`, `sourceAnchor/targetAnchor: [u,v]` where u,v in [0,1] and at least one coordinate 0 or 1; `route: straight|elbow`, `label: string`, `arrowEnd: none|target|both`, `style: Style`, `zIndex` |
| Asset | `id`, `mime: image/png|image/jpeg|image/webp`, `byteLength`, `pixelWidth/pixelHeight`, `blob` in DB; file base64 in backup; immutable, replaced by new ID |
| Checkpoint | `documentId`, `revision`, `schemaVersion`, `createdAt`, complete scene/document copy and referenced asset IDs; keep latest two successful versions, with asset GC respecting both |
| UI session | `documentId`, viewport `{x,y,zoom}`, selected IDs, active tool, local undo state; only viewport may persist separately, never increments document revision |

Rotation on notes/text/images is allowed only if chosen adapter supports it losslessly; until proven the R1 control is fixed at zero (data validator accepts normalized rotations for shapes/strokes and rejects nonzero unsupported type rotations). Engine spike must resolve this capability and update contract/tests before WORK-03.

No frame nesting/cycles, no cross-document connectors and no asset reference without a valid asset. Empty scene is valid; do not auto-create a card on load. Orphan asset collection occurs after a successful transaction and retains anything referenced by documents or retained checkpoints. Permanent document deletion removes its checkpoints and then collects orphan assets. Backups downloaded by the user are outside app deletion control. Retain original raw records when a schema migration fails; do not partially upgrade a document.

## CT-01 Local repository contract (ready to implement)

Asynchronous methods return typed results; unexpected storage errors are wrapped, not swallowed. No HTTP status codes apply to these in-process operations.

- `list({query='', status='active', cursor=null, limit=50})` → `{items: Summary[], nextCursor: string|null}`; limit 1–100. Sort updatedAt descending, ID ascending as tie-breaker. Cursor encodes last pair; list is weakly consistent under concurrent changes. Summary includes id/name/revision/status/timestamps only.
- `load(id)` → document + complete asset map; includes trashed documents only for explicit recovery/lifecycle calls. Writable editor requires active status. Missing = `NOT_FOUND`; invalid schema = `CORRUPT` or `UNSUPPORTED_VERSION`, never a blank writable document.
- `create({id, name, scene, assets})` → revision 1. Validate whole input; timestamps assigned by repository. Existing id = `ALREADY_EXISTS`. App generates id once per user action; on uncertain retry load that ID and compare, not a second random create.
- `save({id, expectedRevision, scene, assets})` → `{revision: expectedRevision+1, updatedAt}`. Compare revision and validate references inside a single read-write transaction; write scene/assets/checkpoint and commit atomically. Serialize writes per document, merge pending edits by scheduling next save after acknowledgment. Newer edits remain dirty if an older save finishes. Metadata change uses the same revision protocol.
- `rename/trash/restore({id, expectedRevision, ...})` → next revision using the same transaction semantics; trash sets trashedAt; restore clears it. Trashed records reject normal scene saves.
- `permanentlyDelete({id, expectedRevision})` requires trashed state; deletes document/checkpoints atomically, then asset GC. Missing on repeated delete is success; stale revision is conflict. UI confirmation is above this method.
- `readCheckpoint(id, revision)` → validated recovery copy; `recover` creates a new active document ID with suffix “Recovered”, preserving damaged source for inspection/export.

Errors: `VALIDATION` with field paths; `NOT_FOUND`; `ALREADY_EXISTS`; `CONFLICT` with actual revision; `QUOTA`; `UNAVAILABLE`; `CORRUPT`; `UNSUPPORTED_VERSION`. Validation is no-write; conflict never retries by overwriting. Storage unavailable at launch offers temporary memory mode only after an explicit warning; it cannot display “Saved locally”. Quota retries are user-triggered after exporting/freeing space. A storage operation taking >5 s changes UI to “Saving is taking longer”; retain pending state until transaction settles. Never start a second write assuming timeout canceled the first.

Cross-tab notifications use BroadcastChannel where supported; revision compare-and-set is authoritative even without it. On notification, clean tabs reload; dirty tabs export/reload through conflict UI. Last-writer-wins is prohibited for persisted R1 content.

```mermaid
sequenceDiagram
  participant U as User
  participant C as Commands
  participant R as Repository
  participant D as IndexedDB
  U->>C: Complete gesture
  C->>C: Validate and append undo step
  C->>R: Save expected revision
  R->>D: Compare and write transaction
  alt Current revision matches
    D-->>R: Commit document, assets, checkpoint
    R-->>C: New revision
    C-->>U: Saved locally if no newer changes
  else Stale revision or storage failure
    D-->>R: Abort
    R-->>C: Typed error
    C-->>U: Keep edits, export or recover
  end
```

## CT-02 Portable backup contract

Proposed filename `.yubu.json`, MIME `application/json`. Envelope: `format: "yubu"`, `schemaVersion: 1`, `exportedAt`, `document` (canonical model), `assets: [{id,mime,byteLength,pixelWidth,pixelHeight,dataBase64}]`. No URLs, scripts or engine callbacks. Validate file bytes before JSON parse, decoded asset sizes, object schema, uniqueness and all references before any write. Invalid base64/decoded image fails the entire import. Export uses one consistent document revision; include all referenced assets and no orphan assets. Import always creates an independent active document, resets revision to 1 through create, generates new element/connector/asset IDs and remaps bindings. Unsupported future schema is rejected with version explanation. Existing portable schema migrations require fixtures before release; no partial import or unknown-field round-trip promise.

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

`mount(container, validatedScene)`, `applyCommand(command)`, `subscribeCommittedChanges(listener)`, `getScene()`, `exportVisual({format, selection, scale})`, `setReadOnly(boolean)`, `dispose()`. Exact engine calls are intentionally not invented. Transient pointer updates must not become independent persisted/history steps. Adapter declares supported kinds and style capabilities; unsupported elements cannot silently disappear. Engine native fields may be cached privately, but canonical content must round-trip without them. WORK-02 must revise this boundary if the engine cannot honor it.

## CT-04 R2 cloud boundary — discovery contract only

Proposed identity + authorized metadata API + authenticated document sync gateway + relational grants/comments + object storage snapshots/assets. No provider or SDK approved. Every connection/subscription/mutation checks tenant/document role; unguessable IDs are not authorization. Presence expires and is not a durable scene element. Invites are single-use/time-limited, accepted by intended verified identity. Asset access uses authorized short-lived fetches. Revoke closes subscriptions and rejects queued writes after reauthentication; offline copies already downloaded cannot be recalled.

Evaluate Yjs or engine-native synchronization, not both as competing authoritative stores. [Yjs](https://docs.yjs.dev/) provides shared types; [origin-scoped undo](https://docs.yjs.dev/api/undo-manager) can support local-user undo. Application must still decide conflict granularity, deleted-element tombstones, permissions during offline periods, snapshot restore and backup retention. R2 upload requires explicit consent, idempotency key per migration, checksum reconciliation and retention of local original. Actual API payloads, pagination, rate limits, deployment and operational guarantees are blocked by DEC-04 and WORK-08; no developer should implement from CT-04 alone.
