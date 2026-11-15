# Template delivery, verification and release

## Ticket sequence

Templates are a separate epic linked to the icon plan. Documentation branch: `feat/yubu-template-library-specification`. Proposed implementation branches live in the individual tickets; none are created merely by this plan. Do not combine all template work into an epic-sized branch.

| Ticket | Result | Readiness / dependencies | Requirements / verification |
|---|---|---|---|
| [YUBU-113](../tickets/YUBU-113.md) | Browse and preview existing starters through the expanded gallery | Ready when implementation is requested; None; use current four schema-1 seeds | TPL-REQ-01/02/03/07; TPL-TEST-01/02/03/07 |
| [YUBU-114](../tickets/YUBU-114.md) | Author stage-A editable template scenes | Ready for original content authoring; integration follows YUBU-113; Existing primitives; YUBU-113 for gallery integration | TPL-REQ-05; TPL-TEST-05 |
| [YUBU-115](../tickets/YUBU-115.md) | Add an explicit insert-into-current-board workflow | Dependency pending: seed contract; asset-aware history discovery; YUBU-113 seed contract; YUBU-107 for symbol cases | TPL-REQ-04/06; TPL-TEST-04/06 |
| [YUBU-116](../tickets/YUBU-116.md) | Resolve specialist notation, provider and attributed content dependencies | Ready: bounded discovery; specialized publication is not ready; Screenshots/catalog; relevant icon tickets for provider evidence | TPL-REQ-05/06; TPL-TEST-05/06 |
| [YUBU-117](../tickets/YUBU-117.md) | Verify template creation, insertion and portable recovery | Dependency pending: selected implementation/content tickets; YUBU-113/114 and chosen YUBU-115/116 outcomes | TPL-REQ-01–07; TPL-TEST-01–07 |

First ready implementation slice: YUBU-113 on existing starters, once implementation is requested. Original stage-A authoring and specialist audit have independent useful work. Specialist publication remains discovery until capability/source contracts are resolved; follow-on tickets must preserve all CSV families and explicitly disposition included/deferred/excluded content. Carl chooses final release breadth; technical/content review ownership is unassigned. No schedule or cost estimates are invented.

## Planned verification — not executed

| ID | Scenario | Expected evidence |
|---|---|---|
| TPL-TEST-01 | Search exact/title/tag/alias/Unicode/no-match; category filters; initial four and 1,000 synthetic entries | Deterministic names/counts, correct empty recovery, no network/logging of queries; record proposed search p95 ≤100ms on reference machine |
| TPL-TEST-02 | Open detail, zoom/fit, related/tag navigation, back/cancel | No document writes; preview matches exact seed digest, query/scroll/focus retained, accessible summary available |
| TPL-TEST-03 | Instantiate every included seed twice, edit one, double-click/Enter, cancel, quota denial, uncertain commit, pending save/conflict on current board | Fresh board/reference IDs, independent content, unchanged seed, no duplicate retry board, no false Saved or silently abandoned draft |
| TPL-TEST-04 | Insert into populated board at negative coordinates/zoom, rotate seed members, overlap existing frame, collide IDs, hit element/raster/definition limits, undo/redo | Translation/order/bindings correct, no accidental grouping or cross-links, atomic failure; one undo restores full prior scene/assets/definitions |
| TPL-TEST-05 | Content/visual review of every included template; edit labels, recolor nodes, move/resize, change connector, save/reload and SVG/PNG export | Original readable content and names, meaningful connected editable structure, preview/scene equivalence, no clipped labels, applicable notices and no unsupported capability claims |
| TPL-TEST-06 | Symbol-bearing seed with pack disabled/unavailable; clean-profile backup restore; unsupported schema; bad digest/missing asset; module failure | Embedded artwork survives; incompatible/corrupt seed cannot partially instantiate, retry safe; generic v1 seeds still work before symbols |
| TPL-TEST-07 | Keyboard/screen-reader Home→search→preview→create and editor→insert; modal close; narrow viewport | Named controls, focus retained/restored, editor fallback respected; automated accessibility plus manual evidence, no conformance claim from thumbnails |

Content rubric: each template has a stated purpose, useful non-sensitive placeholders, a sensible editable starting structure, readable initial fit, correct bindings, honest limitations, consistent thumbnail/detail and author/source review. Blank is deliberately empty; all other included templates need purposeful content rather than a decorative image. No user data or copied Lucid explanatory text in seeds. Stage-C fixtures must demonstrate the approved notation subset before a matching named template is published.

Run existing build/lint/unit and cross-browser workflows plus new template contract tests, recording build, browser/OS and catalog versions. Check generic-only and symbol-enabled configurations; verify no external content requests after app load. Proposed payload budget: catalog metadata/thumbnails ≤250 KiB compressed for initial published set, lazy local seed modules, first detail ready ≤500ms after local module availability. Measure and adjust explicitly if justified; these are planning targets, not executed measurements. Lazy modules must be loaded before advertised as offline-available; fresh offline launch is outside current R1 scope.

Carl UAT: find Concept map, inspect details, create/edit/reload; insert a second template into an existing mixed board and undo; create one reviewed cloud or AI template when available and restore backup in a clean profile. Time the proposed TPL-OBJ-01 task and record missing content. Do not mark withheld specialist families complete because generic alternatives exist.

## Release, migration and operations

Stage-A gallery/content requires no new board schema: preserve old starter IDs and existing scene limits. Bundled catalog metadata is not saved board metadata. Before shipping, validate every seed and preview, publish only reviewed compatible entries, and run all selected-content checks and existing R1 release gates. Symbol templates require the icon schema-2 migration/backup/rollback plan; template code must not bypass it. Specialized primitives require their own versioned contracts before release.

Smoke: search→preview→create→edit→reload→backup/restore→visual export, plus insert/undo if enabled. Block release on scene/reference loss, unreviewed included assets/content, mismatched previews or promised unsupported notation. Withhold individual broken templates, keep existing boards and document affected catalog IDs/versions. No live deployment or remote service creation is performed here.

Rollback a generic catalog/gallery by restoring a compatible app/catalog build; already-created boards remain ordinary editable documents. Removing a template must not delete boards. For schema-changing symbols or specialist types, follow their compatible-build/data-recovery runbooks, never downgrade data blindly. Existing local backup/recovery instructions remain primary. No automatic destructive catalog migration or fetching replacement seeds into existing boards.

Maintenance: version any seed/description/thumbnail change; regenerate preview and rerun fixtures; preserve published IDs and mark deprecated items explicitly. Local diagnostics may include failure code, app/schema and template version, excluding user names/content/search terms. Content/support ownership is unassigned; Carl owns product UAT. No new secrets, remote permissions, billing roles, monitoring service or availability SLA applies. Future user-saved templates and custom tag editing need local storage/export/delete contracts before being promised.

## Traceability and readiness

| Outcome | Requirements | Design | Tickets | Tests |
|---|---|---|---|---|
| TPL-OBJ-01 | TPL-REQ-01/02/03/07 | Gallery states; TPL-BR-02; TPL-CT-01/02 | YUBU-113/117 | TPL-TEST-01/02/03/07 |
| TPL-OBJ-01 | TPL-REQ-05 | Catalog/source rubric; TPL-BR-04 | YUBU-114/116/117 | TPL-TEST-05 |
| TPL-OBJ-01 | TPL-REQ-04/06 | TPL-BR-01/03; TPL-CT-02; icon portability | YUBU-115/116/117 | TPL-TEST-04/06 |

Read catalog→design→chosen ticket. Stage-A contracts are ready to begin under the proposed defaults; source-attributed/specialist examples need the named discovery, and stage-B symbol delivery depends on icon implementation. All stage/UX choices remain proposals rather than user approval of detailed behavior. TPL-DEC-01–03 and TPL-RISK-01–04 are defined in design.md; no duplicate registers with competing rules. Documentation coverage does not establish implemented or release-ready templates.

Documentation validation executed 15 November 2026: 29 unique inventory IDs (four existing, 25 proposed additions), 128 local Markdown file links resolve across the combined pack, and whitespace diff check passed. No expanded-template application tests were run: this is a documentation-only change.
