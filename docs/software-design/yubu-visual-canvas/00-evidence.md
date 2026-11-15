# Evidence and repository assessment

## Source classification

- **Confirmed**: user wants a version of Lucid using Yubu, accepts considering a restart, values diagrams and brainstorming equally, wants personal/local saving first and teams later.
- **Observed**: statements below from source inspection and baseline commands in this checkout.
- **Proposed**: product details, designs, contracts, thresholds and release boundaries beyond the confirmed scope.
- **Unresolved**: register decisions with explicit downstream effects. No customer research, demand, ROI, approved budget or delivery date exists in supplied material.

## Repository evidence

EV-01–EV-08 are the historical planning baseline, preserved at commit `7ca6212`; they describe the prototype before this implementation. They are not claims about current behavior.

Inspected checkout: `/Users/carlkarama/Documents/Files/2025/Github/Yubu/yubu-web-client`. No AGENTS.md was found in the project or checked ancestor directories. No established docs convention was found. Latest observed commit: `2ca58e3`, “Merge pull request #1 from carlkarama/feature/yubu-implement-canvas”. Working files differ from that commit.

| Evidence | Verified source | Observation and implication |
|---|---|---|
| EV-01 | `package.json`, `vite.config.ts` at the planning baseline | React 19, TypeScript, Vite, Zustand, React DnD and Tailwind are declared. Retain tooling; engine compatibility still needs a spike. |
| EV-02 | `src/App.tsx`, `src/main.tsx` at the planning baseline | One Canvas plus Toolkit inside the HTML5 DnD provider; no routing or account shell. |
| EV-03 | `src/components/Canvas.tsx` at `7ca6212` | Fixed 5000 × 3000 surface, root cards, SVG curves between card centers, transient connection preview. No camera/zoom implementation here. |
| EV-04 | `src/components/Section.tsx` at `7ca6212` | Draggable card with first-text editing, text measurement and a mouse connector handle. Content types are broader than rendered content. Hooks follow an early return at line 44. |
| EV-05 | `src/context/store.ts` at `7ca6212` | In-memory sections and connections; no storage adapter/history. Rejects self-links and duplicate directed links. Selection and data share a store. |
| EV-06 | `src/types/index.ts`, `src/components/Toolkit.tsx` at `7ca6212` | Space/Section/Content/Connection prototype. Image button has no handler; emoji may be added to state but Section renders only first text. Type declarations do not prove working media/drawing features. |
| EV-07 | `README.md`, `LICENSE` at the planning baseline | Generic Vite README; project MIT license. No product delivery runbook/test script/CI found among tracked files. |
| EV-08 | Git status at inspection | Pre-existing modifications: Canvas.tsx, Section.tsx, store.ts, types/index.ts. Preserve these. No reset or source mutation performed. |

### Baseline checks executed

`npm run build` passed (TypeScript and Vite production build). `npm run lint` failed with three `react-hooks/rules-of-hooks` errors in Section.tsx at lines 53, 72 and 92. Both commands emitted a Node/npm compatibility warning: installed npm 11.2.0 does not support host Node 20.10.0. These are observed local results, not browser verification or feature acceptance. No product test runner exists in package scripts. Generated build output is ignored by Git.

## External sources reviewed on 15 November 2026

| ID | Primary source | Bounded finding |
|---|---|---|
| EXT-01 | [Supplied Lucid URL](https://lucid.app/) | Redirected to login; no authenticated editor was inspected. Pixel-accurate UI behavior is not verified. |
| EXT-02 | [Lucid get started](https://help.lucid.co/hc/en-us/articles/360049440972-Get-started-guide) | Reference offers diagrams, boards, templates, folders and import entry points. |
| EXT-03 | [Lucid visual collaboration](https://lucid.co/platform/visual-collaboration) | Scope reference includes shared workspaces, facilitation, project planning, AI and data-connected diagramming. This is a capability inventory, not a parity promise. |
| EXT-04 | [React Flow docs](https://reactflow.dev/learn), [whiteboard guidance](https://reactflow.dev/learn/advanced-use/whiteboard) | Node/edge oriented; whiteboarding requires extensions. Freehand example is marked Pro. Do not assume examples are all freely reusable. |
| EXT-05 | [Excalidraw repository](https://github.com/excalidraw/excalidraw) | MIT project with drawing, bound arrows, history, image export and pan/zoom. App collaboration is not assumed to ship through simple package embedding. |
| EXT-06 | [tldraw licensing](https://tldraw.dev/community/license) | Default SDK use is development-only; production requires an appropriate active license key. Hobby licensing is discretionary. No license or price is assumed secured. |
| EXT-07 | [MDN IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) | Browser transactional structured storage is a candidate for local documents/assets. It is not an independent backup. |
| EXT-08 | [Yjs](https://docs.yjs.dev/), [undo manager](https://docs.yjs.dev/api/undo-manager) | Candidate shared-type synchronization and origin-scoped undo for later collaboration; authorization and hosting remain application responsibilities. |

## Reuse versus restart

| Option | Benefit | Cost/risk | Recommendation |
|---|---|---|---|
| Extend current card renderer | Minimal immediate change | Camera, shape model, history, input and freehand all need substantial work | Retain as reference only unless spike proves library choices unsuitable |
| Replace editor inside existing app | Reuses tooling, repo history, brand and assets; clean editor boundary | New domain and rendering adapter required | Preferred proposal (DEC-02) |
| New repository/framework | Maximum freedom | Duplicates setup with no demonstrated benefit | Revisit only if compatibility constraints defeat current stack |

Keep React/TypeScript/Vite, existing project history, Yubu assets subject to product review, and useful interaction lessons. Replace card-only model, fixed surface, ad hoc drawing math and mixed UI/document state. Preserve a reviewable copy of the dirty working tree before implementation; do not treat a commit/tag of HEAD as preserving uncommitted work. There is no observed durable user-data format to migrate, but active in-memory sessions could contain unsaved work. Capture those before replacing the editor. Unknown externally saved files require inventory, not assumptions.

## Current implementation map

- [Application composition](../../../src/app/YubuApp.tsx) and [document library](../../../src/features/documents/DocumentLibrary.tsx).
- [Canonical model and validation](../../../src/features/documents/domain/document.ts), [local transactions](../../../src/features/documents/storage/localDocuments.ts), and [binary storage conversion](../../../src/features/documents/storage/storedDocument.ts).
- [Editor session and saving](../../../src/features/editor/hooks/useBoardSession.ts), [pointer/keyboard input](../../../src/features/editor/components/CanvasSurface.tsx), [memoized hit areas](../../../src/features/editor/components/SceneHitAreas.tsx), [shared artwork](../../../src/features/editor/components/SceneArtwork.tsx).
- [Portable backups](../../../src/features/export/portableBackup.ts), [visual exports](../../../src/features/export/visualExport.tsx), [templates](../../../src/features/templates/boardTemplates.ts), [browser scenarios](../../../tests/yubu.spec.ts).

The old active prototype files were removed after replacement and remain recoverable from Git. Actual final checks are in [verification results](verification-results.md). No production behavior or stakeholder approval is inferred from these local checks.
