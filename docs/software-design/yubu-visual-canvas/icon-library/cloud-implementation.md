# Cloud icon delivery — source audit and implementation decision

15 November 2026 · Follow-up: Carl cannot see the cloud icons. They were planned but absent from the application. Proceed with a visible, usable AWS/Google Cloud catalog, preserving the existing Noir editor and portable documents. No remote issue, push or deployment.

## ICON-DEC-06 — deliver cloud artwork through existing raster assets

The earlier closed-vector symbol/schema proposal is not necessary to make the requested cloud icons usable. Current Yubu already validates, stores, connects, duplicates and exports self-contained PNG image nodes. Use **unaltered provider PNGs**, inserted at aspect-fitted 64-world-unit size, selected as image nodes in one asset-aware undo step. Preserve provider colors in Light and Noir modes. Existing Image description supplies an editable accessible name. No new schema, hidden metadata or SVG import permissions. Deduplicate exact image bytes within a document, including after portable import.

This explicitly narrows this release's contract: artwork is PNG-backed, not path-editable vector symbols; no automatic visible label band, locked-ratio resize, direct catalog-to-canvas drag, architecture container presets or branded application/LLM library is claimed. Existing image movement/properties/rotation/connectors/history and editable backup remain available. Those broader ICON-BR/REQ proposals stay planned; do not mark the entire icon epic complete. Native Person/AI-chip/annotation shapes remain separate from provider artwork.

## Source evidence

Official source pages inspected 15 November 2026:

- [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/): permits customers/partners to use toolkit assets in architecture diagrams; lists third-party diagram tools. Pinned download `Icon-package_07312026.5846e92413caa21490223536cc97f1269e44fa92.zip`; use service 64@5x PNGs, retaining colors and intrinsic whitespace. Resource variants, categories and boundary artwork are separately inventoried, not silently counted as delivered service icons.
- [Google Cloud icon library](https://cloud.google.com/icons): current core-product/category ZIPs and explicitly separate legacy console ZIP. [Product overview](https://services.google.com/fh/files/misc/google-cloud-product-icons.pdf) describes current core/category system. Keep current and legacy edition identities distinct; do not silently substitute one for another.

Original PNG bytes are retained with archive path, SHA-256, image dimensions, source/edition and provider. Mac metadata, duplicate resolution variants and non-PNG inputs are excluded. Download URLs and archive digests are pinned in the generation script/evidence. No generic open-source license or provider endorsement is invented. Provider marks remain their owners' property; these assets are used for diagram nodes. Keep source notices with the local application; public redistribution review remains part of formal release, not an assertion that assets are CC0/MIT.

## Ticket stack and acceptance

- YUBU-106 / `feat/yubu-106-audit-cloud-icon-sources`: official archive audit, pinned ingestion and this decision.
- YUBU-110 / `feat/yubu-110-bundle-aws-service-icons`: published AWS service PNG catalog/provenance and full archive inventory exclusions.
- YUBU-111 / `feat/yubu-111-bundle-google-cloud-icons`: current core/category and clearly marked legacy Google Cloud catalogs.
- YUBU-108 / `feat/yubu-108-search-and-insert-cloud-icons`: discoverable rail entry, search/provider/category/edition filters, names/results/empty/retry, local favorites/recent, one-step center insertion and safe failure. Catalog loads on demand, bundled bytes work offline after catalog loading; no runtime external requests.
- YUBU-112 / `feat/yubu-112-verify-portable-cloud-icon-workflows`: real save/reopen/duplicate/connect/undo, clean-profile backup restore without catalog module, SVG/PNG, Noir/light accessibility and offline/missing-module/storage/capacity checks.

Map to ICON-REQ-01/03/04/06/08 for the delivered raster-backed subset; ICON-REQ-02 supplies click/keyboard center insertion only; ICON-REQ-05 profile Recent/Favorites (in-use remains later if not delivered). Verification records exact coverage and remaining proposals in implementation-progress.md. No existing requirement ID is reused or deleted.
