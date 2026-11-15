# Evidence and catalog map

## What was observed

The eleven screenshots supplied by Carl are reference material, not instructions embedded in a document. They show searchable/categorized packs, collapsible groups, in-use symbols, branded logos, service/resource variants and architecture containers. They do not provide asset files, licenses, exact identifiers, approved quantities, or evidence of Yubu behavior.

| Screenshot filename suffix (all 2026-11-15) | Observed reference |
|---|---|
| 9.34.36 pm.png | In-use symbols, LLMs, cloud applications, system inputs/outputs |
| 9.35.00 pm.png | System I/O, AI workflow components, system integration/flow |
| 9.35.26 pm.png | AWS groups, analytics, application integration, AI |
| 9.35.52 pm.png | AWS AI continuation, blockchain, business, finance, compute |
| 9.36.00 pm.png | AWS contact center, containers, customer enablement, database, developer tools, end-user computing |
| 9.36.08 pm.png | AWS web/mobile, games, general resources, IoT |
| 9.36.17 pm.png | AWS management/governance, media, migration, networking |
| 9.36.39 pm.png and 9.37.54 pm.png | GCP groups, AI/ML, APIs, compute, analytics, databases, developer tools |
| 9.38.02 pm.png | GCP developer tools, zones, IoT, management, migration, networking |
| 9.38.09 pm.png | GCP networking, security, storage, uncategorized |

Original files are under `/Users/carlkarama/Desktop/`. Overlapping screenshots are not additive inventories. Small unlabeled glyphs, including some LLM/application marks, remain unidentified; do not assign guessed brands or crop/retrace Lucid artwork. The CSV is an explicit proposed starter list, not a transcription claiming every glyph was identified.

Verified repository: `BoardEditor.tsx` imports lucide-react for controls; `documents/domain/document.ts` defines shape/note/text/stroke/image/frame, with no symbol element; `SceneArtwork.tsx` renders those types; `portableBackup.ts` accepts schema 1 and raster assets only. Raster bytes and local revisions already have persistence/recovery paths. These are findings, not proposed component claims.

## Source policy

Sources checked 15 November 2026:

- [Lucide license](https://lucide.dev/license): ISC, with listed Feather-derived icons under MIT. Retain applicable notices for selected glyphs. Suitable source candidate for generic symbols; it does not supply the requested brand/service catalogs.
- [Official AWS architecture icons](https://aws.amazon.com/architecture/icons/): source entry for AWS artwork. Exact downloaded archive, edition, included terms and application redistribution/export suitability still require YUBU-106 evidence. Availability for diagrams alone is not proof every intended distribution is permitted.
- [Official Google Cloud icons](https://cloud.google.com/icons): distinguishes updated product/category icons and legacy console assets. Recommend the current collection for new nodes, with a clearly labeled legacy pack only if a needed service is absent. Do not mix editions silently.

These pages identify sources; no provider asset archive has been ingested or cleared by this planning task. Brand assets require a recorded official brand-kit URL, exact file and applicable terms before inclusion. Unknown review status is not permission. Generic substitutes may be shipped under their own names without pretending to be a brand logo.

## Catalog coverage

The CSV assigns stable candidate IDs, categories, stages, source family and review state. All rows are proposals. Friendly display names and provider service existence/naming must be checked against the selected archive before implementation; no count here claims current service availability.

| Family | Starter categories | Expansion retained |
|---|---|---|
| System | People/I/O; data/files; integration/flow; infrastructure/security | Further generic resources where actual workflows need them |
| AI workflow | Agent, model, prompt, message, attachment, branch, retrieval, embedding, vector store, tool, guardrail, output | Additional components from demonstrated diagrams; no AI execution |
| Brands | Recognizable LLM providers and applications from reference, plus explicitly named useful candidates | Verify uncertain screenshot marks separately; retain unresolved list in audit |
| AWS | Compute, containers, storage, databases, network, identity, integration, AI and analytics | Groups; Analytics; Application Integration; Artificial Intelligence; Blockchain; Business Applications; Cloud Financial Management; Compute; Contact Center; Containers; Customer Enablement; Database; Developer Tools; End User Computing; Front-End Web & Mobile; Games; General Resources; IoT; Management & Governance; Media Services; Migration & Modernization; Networking & Content Delivery. Screenshots show 22 named groups of a stated 28; remaining six require inventory, not invented names. Add all applicable current archive categories, including those not captured. |
| Google Cloud | Compute, containers, storage, databases, network, identity, APIs, AI and analytics | Groups; AI/ML; API Management; Compute; Data Analytics; Databases; Developer Tools; Google Cloud Zones; IoT; Management Tools; Migration; Networking; Security; Storage; Uncategorized. These 15 are reference labels, not a promise of current taxonomy. |

Legacy category/service names are recorded with current equivalent or an unavailable/deprecated explanation. Category tiles, service nodes, resource variants and boundaries each get distinct IDs when semantically different; repeated sizes of identical artwork are not separate user choices. Full-catalog completion means a pinned archive inventory reconciled to supported, deprecated or explicitly excluded entries with reasons, not an unverified numerical parity claim.

Architecture containers start with generic system boundary, AWS cloud/account/region/AZ/VPC/subnet/security boundary and GCP organization/project/region/zone/VPC candidates. These require archive identification and frame behavior review; a branded cloud logo is not a container. Existing frames cannot nest: the first container release keeps that constraint and allows top-level membership only. Nested cloud hierarchy is a separately specified future extension, visibly explained in the library.

## Proposed starter totals

165 candidate entries (including boundary presets): system: 40, ai-workflow: 12, llm-brands: 10, application-brands: 35, aws: 27, gcp: 28, containers: 13. Counts describe this proposal only. No candidate asset is ingested or cleared.
