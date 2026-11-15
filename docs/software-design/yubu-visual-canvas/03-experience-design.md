# Experience and interaction design

Original Yubu interface implemented for R1. This specification describes its intended behavior; verification-results.md records executed coverage and remaining review. No authenticated Lucid editor inspection or pixel-perfect reproduction is claimed.

## Navigation and journeys

Home → blank/template/import → Editor → saved locally → Home or export. Home includes recent documents, name search, template entry and Trash. R1 uses a local document identifier in route state; a URL identifies a local record only and is not a sharing mechanism. Later team navigation is workspace → document → members/comments/history.

```mermaid
flowchart LR
  Home --> New[Blank or template]
  Home --> Import[Validate backup]
  New --> Editor
  Import -->|Valid new copy| Editor
  Import -->|Invalid| Error[Explain failure, keep file unchanged]
  Editor --> Pending[Unsaved changes]
  Pending --> Saving
  Saving -->|Transaction commits| Saved[Saved locally]
  Saving -->|Quota or conflict| Recovery[Keep edits, export or retry]
  Saved --> Editor
  Recovery -->|Retry succeeds| Saved
```

## Screen contracts

| Screen | Visible data/actions | States and recovery | Requirements |
|---|---|---|---|
| Home | Document names, local updated times, create/template/import/search, per-item rename/duplicate/trash | Loading skeleton without accidental creation; empty explains local-only storage and create; search no-results has clear-search; storage unavailable offers import into temporary session with export warning | REQ-01,08,10 |
| Editor | Top: Yubu/Home, name, save status, undo/redo, export. Left: select/hand/shapes/connector/note/text/pen/eraser/image. Right: selection properties. Bottom: zoom/fit; collapsible element list | Loading prevents mutation until validated; corrupt record offers raw recovery download if readable and backup import; missing/trashed ID returns explicit Home action; unsupported schema opens no writable editor | REQ-02–09 |
| Template chooser | Blank, flowchart, brainstorm, mixed system-planning previews and names | Cancel no record; successful creation opens new copy; failure preserves home; previews are original assets | REQ-10 |
| Backup/import/export dialog | Format, full board/selection, scale, bounds, byte-limit guidance; file validation result | No silent overwrite; invalid file shows first errors and limits; export failure retains editor; image render limits offer smaller scale; success initiates download, does not claim disk backup confirmed | REQ-09 |
| Trash | Trashed documents with restore/permanent delete | Empty state; delete confirmation names document and permanence; cancel preserves record; failed deletion retains item | REQ-01 |
| R2 share/comments/history | Verified member roles, pending invites, anchored comment threads, snapshots | No R1 placeholder share link; R2 forbidden state explains access change; offline presence never implies saved server state | REQ-11,12 |

## Interaction specification

One scene and one selection model serve diagrams and brainstorming. Switching tool palettes never converts or drops elements. Clicking blank space deselects; Shift-click toggles multiselection. Drag handles separate movement from text editing. Double-click/Enter edits text, Escape exits editing; Escape again returns to select. Shape/note tool click places a default-size element, drag creates explicit bounds. Connector tool chooses source boundary then destination; preview is transient, Escape cancels. Toolbar also offers select-source/select-destination for keyboard use.

Space-drag pans unless a text field owns the keystroke. Zoom anchors at pointer; toolbar zoom anchors at viewport center. Arrow keys move selected elements one world unit, Shift+arrow ten; text fields retain native arrow behavior. Backspace/Delete removes selection only outside text inputs. Cmd/Ctrl+Z and Shift+Cmd/Ctrl+Z apply history contextually. Controls must expose shortcuts in labels/help, not rely on discovery.

Pen captures world points, eraser deletes whole strokes (BR-03/07). Frame groups at most one level; moving frame moves contents and attached connectors recompute. Select-all, duplicate, grouping and alignment are available in menus as keyboard-operable alternatives to gestures. Properties show mixed values honestly for multiple selections. Notes support color and text; images retain aspect ratio by default. No user-controlled HTML is rendered.

Saving status: “Unsaved changes” → “Saving…” → “Saved locally”. On failure show a persistent message and “Download backup”/“Retry”. A stale-tab conflict additionally disables editing, preserves a downloadable unsaved snapshot and offers reload. Closing with pending/failed edits triggers browser leave-warning where supported; safe autosave cannot depend on unload events.

An accessible element list names each element by type/label and supports selection, text editing, numeric position/size and deletion. Creation announces success without moving focus unexpectedly. Dialog focus is trapped and restored; error messages are associated with fields and announced. Color is never the only indication of selection or save status.

R1 desktop layout collapses properties before tools when space narrows. Below supported editor width, offer Home/export and a clear limitation instead of unusably small controls. No polished mockups were produced because architecture and scope can be settled with these behavioral specifications; engine spike must resolve input feasibility before detailed visual design.

## Implemented interaction refinements

Double-click/Enter focuses the selected element's text in the properties panel. With Pen selected and canvas focused, Enter starts a keyboard stroke, arrows extend it and Enter commits; Escape cancels. Hand-tool arrows pan. A temporary session requires explicit acceptance and displays that it is not saved locally. Corrupt records remain visible as recovery entries, with a new-copy recovery action and a raw-record download. Raw recovery files are diagnostic recovery artifacts, distinct from importable `.yubu.json` backups.

## Proposed icon library

See [library interactions and states](icon-library/requirements-and-experience.md#library-screen-and-states) for search, packs, in-use/recent/favorite symbols, keyboard/drag/click insertion, labeling and error behavior. This extends the existing editor rather than replacing its tools; it is not implemented UI.

## Implemented stage-A template discovery and use

[Template screen flow](template-library/design.md#screen-flow-and-states) extends Home and the editor resources panel with a gallery, detail preview, tags and related templates. New board is primary; Add to current board is explicit and undoable. Cancel/error preserves existing work. Reference paywalls/AI shortcuts are not feature requirements.
