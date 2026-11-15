# DEC-01: R1 canvas engine evaluation

Decision: use a small native SVG/React engine operating directly on Yubu's canonical scene for R1. This is an engineering decision under the user's implementation request, not a claim of feature parity with mature editor SDKs. It extends the original option set with the existing custom-renderer alternative from the business case.

| Candidate | Evidence inspected | Assessment |
|---|---|---|
| Excalidraw | Official SDK docs and project feature inventory, reviewed 15 November 2026 | Broad tool coverage and permissive project license. Native scene, bound text and grouping require a second representation/adapter for the specified canonical format. Not mounted or benchmarked; not disqualified by a claimed runtime failure. |
| tldraw | Official production licensing documentation | Combined-canvas candidate, but production licensing is an additional dependency/commitment. No license obtained, no production SDK integrated. Not runtime-tested. |
| React Flow | Official whiteboard documentation | Strong node/edge foundation; freehand requires extension and does not remove Yubu-specific history/group/storage work. Not runtime-tested. |
| Native SVG + React | Implemented geometry/artwork/history modules and domain tests; browser evidence follows | Direct canonical representation, shared SVG output and one scene/state/history. No format conversion or SDK licensing dependency. Selected for the bounded R1 toolset; Yubu now owns interaction, accessibility and performance maintenance. |

Sources: [Excalidraw SDK](https://plus.excalidraw.com/docs/sdk), [tldraw license](https://tldraw.dev/community/license), [React Flow whiteboard](https://reactflow.dev/learn/advanced-use/whiteboard). This is a source-informed comparison with a working selected implementation, not four equivalent prototype benchmarks.

## Contract reconciliation

CT-03 is implemented through declarative `SceneArtwork`, a session command/history controller, SVG input surface, and shared visual exporter rather than an imperative mount/getScene wrapper. The canonical Scene is the only durable representation. Pointer previews, selection and camera remain transient. All element types can render normalized rotation, including images; frame rotation remains fixed at zero in controls because child transforms are world-based. Strokes store local points and rescaling must rescale points.

CT-01 stores each document with its referenced binary raster bytes in one atomic IndexedDB record and complete checkpoint copies in a second store. The storage adapter reconstructs Blobs and also reads earlier Blob-backed records; the byte representation avoids the observed WebKit Blob/File IndexedDB preparation failure. This deliberately replaces the proposed separate asset store: ownership is document-local and no cross-document asset sharing exists, so removing records/checkpoints also removes their embedded images. Latest two successful revisions are retained. Revisions serialize stale writers independently of BroadcastChannel delivery. This simplifies atomicity at the cost of duplicating checkpoint image bytes.

The R1 UI uses stable local document IDs in hashes; these are not share links. CT-01 list reads all valid records with client-side search, rather than cursor paging, for the personal library. Corrupt-record handling and browser fault evidence must be verified before acceptance.

## Evidence and revisit triggers

Domain tests cover binding updates, group movement, fresh IDs/internal-link duplication, negative coordinates, transform inversion, command coalescing and 130-step history. The browser suite exercised the exact mixed qualification fixture on all three available engines, along with asset/backup round-trips, selection/export/keyboard workflows and concurrent persistence. The large-board pan-and-drag benchmark passed. Actual measurements and remaining limits are in verification-results.md; they are not inferred from unit timing.

Revisit when large scene traces miss targets, rotated grouping is requested, touch/advanced routing/accessibility cannot be maintained, or R2 collaboration warrants engine-native synchronization. A later migration must preserve schema fixtures and editable backups.
