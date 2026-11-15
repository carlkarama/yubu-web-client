# Yubu template library — first usable release

15 November 2026 · TEMPLATE-EPIC-01 · Stage A implemented locally; baseline plan `b6e1c98`, implementation evidence below.

Carl requested templates in addition to the [icon library](../icon-library/README.md), supplying three more Lucidchart screenshots. This pack extends REQ-10 (existing starter templates) and refines the template-related portion of REQ-13 (advanced diagramming). Existing R1 remains implemented as previously verified; stage A now adds a working gallery, detail previews, independent board creation and insertion. Stage B/C remain proposed follow-ons.

**TPL-OBJ-01:** start a useful editable diagram or brainstorming board without laying out every object manually. Proposed personal UAT target: find a named template, inspect it, create a board and change three components within three minutes; restore it independently from backup. No baseline timing, ROI, delivery date or budget is known. Carl is the local user/product decision owner; implementation/content reviewers are unassigned.

Use original Yubu template layouts and original descriptions; reference screenshots establish categories and interactions, not permission to copy Lucid assets, premium content or author works. Their Upgrade button, AI shortcut, Premium badges and collaboration copy are observations, not requested billing, AI or team functionality. All 19 included local templates are available without an account or paywall. Personal saved templates are proposed later, not implied by the screenshot tag section.

## Proposed stages

| Stage | Scope | Dependencies |
|---|---|---|
| A | Searchable gallery, detail preview and original generic diagram/whiteboard templates; retain current four starters | Existing shapes/notes/text/connectors; no icon-schema dependency |
| B | AI/system/cloud templates with reviewed embedded symbols | Relevant icon tickets and schema-2 portability; generic alternatives can ship independently |
| C | BPMN process/choreography, specialized branded architecture and floor-plan content | Explicit notation/interaction/content discovery; never advertise compliance or scale accuracy prematurely |

Cost drivers: original content authoring, previews, usability review and any specialized editor primitives. Alternatives: keep four starters (low cost, limited variety), import complete external boards (manual and rights/fidelity risks), or connect a hosted marketplace (unneeded network/identity complexity). Recommend a bundled local catalog reusing current scene cloning. No marketplace, creator payments, live integrations, medical guidance, BPMN execution/XML interchange, automatic org layout or building-code compliance is added by a template thumbnail.

Read [catalog and screenshot evidence](catalogue.md), [candidate inventory](catalogue.csv), [requirements and contracts](design.md), then [delivery and verification](delivery-and-verification.md). [Implementation progress and checks](implementation-progress.md) record the delivered 19-template stage-A candidate. YUBU-113/114/115 are implemented; YUBU-116 remains partly discovery and YUBU-117 retains manual release gates. Specialized content remains discovery. These are local tickets; no remote issue creation or deployment.

Local source branches are stacked by ticket; the integrated candidate is `feat/yubu-117-verify-editable-template-release`. Use Home → Explore templates or the editor’s Templates button. [Specialist capability audit](specialist-capability-audit.md) records the retained cloud/BPMN/attributed/floor-plan scope.
