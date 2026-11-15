# Template requirements, UX and contracts

All TPL rules below are proposals. Local user permissions, privacy and existing BR-01–08/NFR-01–07 continue. Template = immutable versioned seed plus catalog metadata; board = independent editable instantiated copy. An existing board never remains linked to future template changes.

## Canonical rules and acceptance

| ID | Rule / behavior | Acceptance / planned test |
|---|---|---|
| TPL-REQ-01 | Browse templates from Home and the editor resource panel; search name/aliases/tags and filter category. Stable order: exact name, prefix, alias/tag match, then display name/ID. | Existing four starters and available new templates are discoverable; empty/no-match has clear-filter/blank actions; TPL-TEST-01 |
| TPL-REQ-02 | Open details without creating a board: name, original description, intended use, tags, creator/source where relevant, compatibility/dependency state and zoomable read-only preview. Related cards use shared tags, exclude self and are deterministic. | Preview changes do not touch stored documents; escape/back restores result query/scroll/focus; TPL-TEST-02 |
| TPL-REQ-03 | Use template creates a new board, never replaces current work. Offer optional name initialized to template title, validated by BR-06. Disable repeated submission while in flight. | Cancel creates nothing; success opens one new independent document; quota/error leaves preview available with retry/recovery; TPL-TEST-03 |
| TPL-REQ-04 | Optional editor action Add to current board, distinct from New board, inserts seed content as one undoable transaction at chosen drop point or viewport center. | Existing content retained; references remapped, geometry translated from seed bounds, no capacity-overrun partial insertion, one undo removes inserted content/definitions only; TPL-TEST-04 |
| TPL-REQ-05 | Every included content item is original/reviewed and fully editable; preview derives from its exact seed/version. | Seed and thumbnail/detail match, labels/shapes/connectors editable; no screenshot used as the finished template; TPL-TEST-05 |
| TPL-REQ-06 | Resolve schema and symbol dependencies before use; stored board and backup contain everything needed to render without catalog. | Unavailable/incompatible seed cannot instantiate; no silent brand substitution or raster flattening; updates do not change existing boards; TPL-TEST-06 |
| TPL-REQ-07 | Keyboard users browse/search, inspect preview, create or insert; named preview zoom controls and textual content summary supplement artwork. | Focus visible/restored; no trap in zoom view, thumbnails decorative when card has a name; narrow Home gallery usable, editor minimum unchanged; TPL-TEST-07 |

**TPL-BR-01:** instance generation remaps document, element, connector, raster IDs and frame references. Content-addressed symbol definition IDs remain unchanged/deduplicated; frame corner marks count as references. No IDs collide with target scene. Source seed cannot be mutated by editing a created board. Existing undo/deletion/checkpoint rules continue.

**TPL-BR-02:** default action is New board, including when invoked inside an editor. Do not leave the current board while a save failure/conflict is unresolved without its existing recovery flow. Add to current board is an explicit secondary action only on active writable boards. Temporary sessions may instantiate in memory with visible existing temporary status; never display Saved before durable transaction.

**TPL-BR-03:** schema-1-only templates work before icon implementation; symbol-based templates require icon schema 2 and compatible graphics grammar. Gallery metadata may list planned items only in development documentation, not as functional product cards. Published-but-load-failed items show retry; dependency-incompatible items explain the requirement and cannot create broken boards.

**TPL-BR-04:** names/labels/tags are plain text, never HTML; metadata source URLs are not fetched during browsing. Thumbnails and seed assets bundled locally; no external previews or telemetry. Existing document/asset/file caps apply to created or merged scenes. Proposed per-seed content budget: 500 elements, 500 connectors and existing byte/pixel limits; preview uses those validated bounds. Larger specialist cases require review, not a hidden increase to global caps.

## Screen flow and states

Home offers featured templates plus Browse all. Editor resource panel has clearly labelled Icons and Templates choices. Gallery uses named categories (diagramming, brainstorming, process, product/design, architecture, analysis, education, layouts), search and thumbnail cards. Select card → details → New board (primary) or Add to current board (secondary, editor only). Return from details retains search/category/scroll. Related cards are optional navigation, not a mandatory carousel; keyboard-visible Previous/Next or a simple list if needed. Tags act as filters. No premium labels, upgrade button, AI shortcut or fake authorship is imported from the reference.

Preview fits the full scene initially; zoom +/- and Fit change preview camera only, constrained to existing zoom range, with text summary of structure and intended use. Preview camera is separate from editor camera/undo. Loading skeleton has an accessible status; module failure retries, unavailable schema explains next action, empty category returns to all, cancellation preserves the existing board. Failure during create retains the exact seed version/name for retry and never reports success. Keep the dialog open until commit success, unlike immediately closing the current chooser. Prevent double click/Enter while pending; create once per operation token and reconcile any uncertain commit by generated board ID before retry. Focus moves to new board title/element list after success; failed submission retains actionable error focus.

## TPL-CT-01 catalog and ownership

Extend existing `src/features/templates/` with pure catalog/search and immutable seed modules; proposed UI components TemplateGallery, TemplateDetails and TemplatePreview belong there. DocumentLibrary and BoardEditor invoke this feature; app handles board navigation/recovery. Domain stays independent of React/template UI; reuse existing shared scene artwork and exported bounds/text layout. Do not introduce another scene store. Actual component filenames are design proposals.

Manifest fields: `id` stable namespaced string, `version` immutable revision string, `name`, `description`, `category`, `tags`, `aliases`, `authorLabel`, `provenance` (original author/reviewer or reviewed source/terms), `sceneSchemaVersion`, `requiredDefinitions` (digest IDs), `seedDigest`, `previewDigest`, `summary`, `status: published|deprecated`. Build-time-only withheld/planned rows stay out of shipped manifest. Deprecated remains loadable for saved/template-version references but not featured. Each manifest points to a bundled validated BoardFile seed; no executable remote generator or arbitrary markup. Preview is generated from the same seedDigest and shared renderer. Validate full definitions/raster integrity, unique refs and notices before publishing; hash mismatch in runtime module disables use and offers retry/recovery.

No new persistent board metadata is required merely to expand the generic gallery. Keep source template/version/digest in manifest and content fixtures; once instantiated, a board is self-contained. If future requirements demand persisted template lineage, specify it via a separately versioned domain contract rather than writing unknown fields into strict v1. Symbol templates use the planned icon schema-2 reader. Existing preference storage need not change; personal templates/favorites/custom tag editing remain later discovery.

## TPL-CT-02 instantiation and merge

`instantiateTemplate(templateId, version, name)` resolves an exact published seed, validates schema/assets/limits, clones/remaps it and returns a fresh BoardFile. Persistence uses existing atomic creation/revision checks, one generated ID per operation. A failed operation yields a typed missing-template, unsupported-schema, corrupt-seed, capacity, storage/conflict or cancelled result. Validation is side-effect-free; commit and navigation are separate stages. No network retries.

`insertTemplate(targetFile, seed, origin)` prepares a pure merged candidate: compute complete seed bounds including labels; translate its top-left to origin; preserve relative positions, rotation and internal anchors; add its z-order above the target while preserving seed order. Clone seed references per TPL-BR-01; preserve target identity/revision/camera and external bindings. No automatic connectors to old content and no reparenting into a frame merely because insertion overlaps it. Validate combined raster/definition/capacity budgets before applying a single history command; persist with expected revision. Failure/cancel leaves target unchanged and no orphan assets. Undo must restore the previous definition/asset subset. Scene/asset history support is a dependency to resolve explicitly in YUBU-115, not presumed from a renderer-only implementation.

## Decisions and risks

- TPL-DEC-01: recommend original local catalog instead of copying Lucid content or adding a marketplace; proposed, Carl product owner.
- TPL-DEC-02: recommend generic stage A independent of icons, later symbol-backed scenes and specialist discovery; proposed, Carl chooses breadth.
- TPL-DEC-03: recommend create-new as default and explicit insert secondary; proposed UX, no silent board replacement.
- TPL-RISK-01: source-attributed/premium content copying risk; original authoring and per-item source review, reviewer unassigned.
- TPL-RISK-02: preview diverges from seed or imports flatten content; same-digest shared rendering and editable round-trip tests, owner unassigned.
- TPL-RISK-03: misleading BPMN/assessment/floor-plan claims; bounded specialist discovery and explicit limitations, owner unassigned.
- TPL-RISK-04: insertion loses history/assets or overwrites current work; transactional merged candidate and quota/conflict/undo fixtures, owner unassigned.

These risks are anticipated design concerns, not reported production incidents.
