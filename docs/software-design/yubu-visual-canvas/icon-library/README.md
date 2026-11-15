# Yubu icon and symbol library — plan and cloud implementation

15 November 2026 · Original plan plus implemented cloud subset · Baseline inspected: `1eac657` · Feature: ICON-EPIC-01.

Carl asked to map the icons to add using eleven Lucidchart screenshots. The original pack specified placeable diagram symbols alongside toolbar icons. Carl subsequently requested their implementation and called out the missing cloud library. The current cloud subset and actual verification are linked below; broader symbol scope and sequencing remain proposals.

## Current implementation

The cloud subset is now implemented: 305 AWS service entries and 261 current/legacy Google Cloud entries, with search, filters and portable PNG-backed insertion. [Implementation progress](implementation-progress.md) records precise coverage and checks; [ICON-DEC-06](cloud-implementation.md) supersedes the unimplemented vector/schema approach for this increment. The historical proposed catalog and broader symbol behavior below remain planning.

## Outcome and scope

**ICON-OBJ-01:** Carl can describe a system or AI workflow with recognizable components, connect them, and reopen or export it without losing symbols. Proposed UAT target: find and insert five named components within two minutes without external image downloads, then restore the board in another profile with identical artwork. There is no measured baseline or financial ROI. The value is reduced manual image gathering and clearer personal diagrams; no new buyers, accounts, paid providers or server are needed.

Five catalog families cover the supplied reference: system components, AI workflows, application/LLM brands, AWS architecture and Google Cloud architecture. Architecture containers are included as a separate behavior from icons. The complete provider catalogs remain the expansion goal; an initial selection is not a claim of Lucid parity. Azure appears as an application logo; an Azure architecture pack is an optional future addition, not confirmed scope. Logos represent diagram nodes, not working integrations or AI calls.

| Proposed stage | Deliverable | Boundary |
|---|---|---|
| A: foundations and generic symbols | Versioned portable symbol model, searchable library, system/AI workflow symbols | Independently useful; no brand clearance dependency |
| B: branded starter packs | Reviewed application/LLM logos plus AWS/GCP starter catalogs | Each asset must pass source, fidelity and redistribution review |
| C: catalog expansion | Inventory and review the remaining AWS/GCP services, resource variants and meaningful containers | Preserve screenshot category coverage; reconcile legacy names; no fixed promise of 28/15 groups |

Alternatives: continue importing raster images (already possible, but manual naming/search and reuse remain poor); adopt a hosted symbol CDN (adds runtime network dependency); replace the editor (unnecessary for this gap). Recommend extending the existing SVG editor with local, curated definitions. Cost drivers are artwork normalization, rights review, migration and export fidelity; no schedule, asset count for complete provider parity, or budget has been agreed.

## Reading order

1. [Evidence and catalog map](catalogue.md)
2. [Row-level proposed starter inventory](catalogue.csv)
3. [Requirements and experience](requirements-and-experience.md)
4. [Technical contracts](technical-design.md)
5. [Delivery, verification, release and registers](delivery-and-verification.md)

The existing [R1 pack](../README.md) remains the baseline. This extension refines the library portion of REQ-13; other advanced diagramming remains discovery. Existing local-only, privacy, capacity and accessibility constraints continue unless this pack explicitly proposes an addition. First ready work: repository-local [YUBU-106](../tickets/YUBU-106.md), source/asset audit with a generic-symbol fixture. Foundation implementation follows its normalization output. No external tickets or remote publishing were requested.

## Linked template scope

Carl subsequently requested an expanded [template library](../template-library/README.md). Generic templates can ship independently; AI/cloud/branded seeds reuse reviewed icon definitions and schema-2 portability. Template insertion must remap references and retain definitions in undo/backup. Template-specific requirements and tickets live in that pack, without changing the 165-candidate icon inventory.
