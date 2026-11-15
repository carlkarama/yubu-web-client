# Business case and product scope

## Opportunity and value

The user wants their own visual workspace inspired by Lucid. Proposed problem: moving between diagrams and brainstorming interrupts thinking and makes personal design work harder to maintain. This problem is an assumption requiring personal-use validation, not market evidence. Yubu should let one person sketch ideas, structure them into diagrams, return later and export their work without operating a server.

Primary user and initial beneficiary: Carl. Later users: invited teammates, document reviewers and workspace administrators. A buyer role exists only if commercial SaaS is chosen. Engineering/support ownership is unassigned. Doing nothing means retaining the current volatile prototype or using an existing tool.

## Outcomes (targets proposed)

| ID | Outcome | Baseline | Target and measurement |
|---|---|---|---|
| OBJ-01 | Think and diagram in one place | Prototype has text cards and curves only | Carl completes a mixed brainstorming/process-map task in ≤10 minutes after brief onboarding; R1 UAT |
| OBJ-02 | Keep and recover personal work | Store is volatile | 100% semantic round-trip of acceptance fixtures across reload and export/import; no silent overwrite in fault cases; R1 gate |
| OBJ-03 | Produce usable shareable output | No export observed | Three representative mixed boards export without clipped content or missing labels; R1 UAT |
| OBJ-04 | Collaborate safely later | No identity/backend observed | Two authorized editors converge after reconnect; revoked viewer cannot mutate; R2 gate |

No monetary return, adoption forecast or schedule is supported. For R1 the value mechanism is personal utility. Later pricing is undecided. Main cost drivers are editor customization, data safety, testing and maintenance; R2 adds identity, synchronization, database/storage hosting and support. AI adds inference spend and privacy decisions. A purchased SDK may change cost/licensing feasibility (DEC-01).

## Alternatives

Use Lucid directly: mature functionality, but does not create an owned Yubu product. Embed an existing editor: fastest route to core mechanics, with customization and license constraints. Extend the current renderer: full control but significant interaction and correctness burden. A new framework is possible but not justified by the small existing app. The initial embedded-engine proposal was superseded by DEC-01: a native SVG/React engine over the canonical scene, with Yubu owning interaction maintenance. See engine-evaluation.md for the comparison and qualification evidence.

## Release boundaries

| Release | Included scope | Explicit boundary |
|---|---|---|
| R0 engineering foundation | Preserve prototype; domain/storage contract; engine comparison and compatibility | Internal work, not a usable product release |
| R1 personal combined canvas | Document home, naming/search/trash; shapes and attached labeled connectors; notes/text/freehand/images; camera; selection/group/align; history; autosave; backups; templates; SVG/PNG | One user, one browser profile; no account or public share link; no full offline app-launch guarantee |
| R2 small-team collaboration | Accounts, cloud document sync, invitations/roles, live editing/presence, comments, snapshots and personal-to-cloud migration | Private workspace first; no anonymous editing or subscription system by default |
| R3+ broader Lucid-like capabilities | Rich shape libraries, multipage documents/layers, auto-layout, ERD/org-chart generation, Mermaid, import formats, facilitation, presentation, task cards/tables/timelines, integrations and optional AI | Each capability needs discovery; no proprietary file-format fidelity promise |
| Optional commercial track | Plans/quotas, billing, admin console, enterprise identity/audit/retention controls | Only if a public SaaS is chosen; not a confirmed requirement |

Equal diagramming and whiteboarding priority means both are R1 acceptance gates. A diagram-only release does not meet the user's answer. Exact Lucid feature parity has no bounded definition yet; the R3+ inventory preserves that ambition without claiming a complete clone can be built in one release. Use original Yubu branding and interface assets as an engineering/product constraint; no legal conclusion is asserted.

## Validation and feasibility

WORK-02 must demonstrate a mixed board, not two disconnected editors. Carl's UAT uses a flowchart, brainstorm and mixed system-design board. A storage fault rehearsal must precede daily-use adoption. Validate whether R1 removes the need for Carl's existing tool on these tasks; if not, record concrete missing behaviors before expanding scope. Technical feasibility is credible for a personal browser app, but engine fit, data lifecycle and accessibility remain unproven. No external integrations, payments, market launch or stakeholder outreach is required to validate R1.

## Subsequent icon-library opportunity

Carl identified missing placeable symbols and supplied reference libraries. [ICON-OBJ-01 and scope](icon-library/README.md#outcome-and-scope) define the proposed value, alternatives, staged catalog and unvalidated success target. This is a personal diagramming extension; no market validation, paid integration or new business model is inferred.

## Template-library follow-on

[TPL-OBJ-01](template-library/README.md) adds faster editable starting points, preserving diagramming and brainstorming equally. The proposal extends the current four starters with original layouts and staged specialist content. No premium marketplace, AI service or remote collaboration is inferred from screenshot controls.
