# Yubu

A personal canvas for diagrams, brainstorming and a little clarity. Built with React, TypeScript and a native SVG editor. Boards stay in your browser; accounts and team collaboration belong to a later release.

## Run locally

Use Node 22.12 or newer on a supported Node release (`.nvmrc` selects Node 22).

```sh
npm ci --cache .npm-cache
npm run dev
```

Open [Yubu](http://127.0.0.1:5173). The development command uses a fixed port because browser data belongs to an origin. Switching between localhost, 127.0.0.1, ports or browser profiles does not move your boards. Export a Yubu backup before changing your usual address or clearing browser storage.

## What you can do

- Create blank, flowchart, brainstorm or mixed planning boards; rename, search, duplicate, trash and restore them.
- Mix shapes, attached connectors, sticky notes, plain text, freehand strokes and local raster images on one canvas.
- Click a sticky note to type directly inside it. Enter adds a line; click outside, Escape or Ctrl/Cmd+Enter finishes editing. New notes are ready to type immediately; edits autosave and support undo/redo.
- Select, group, align, distribute, resize, duplicate and undo/redo; use the element list and properties with your keyboard.
- Duplicate selected elements with the copy button beside Undo/Redo or Ctrl/Cmd+D while the canvas is focused. Copies appear in front with a small offset; selected groups include their contents and internal connectors.
- Autosave locally, recover a checkpoint copy, download unsaved work after a storage failure, and protect against stale tabs.
- Save editable `.ybx` project files with **Save project** in the editor or the board's library menu. **Export** also offers `.ybx`, SVG and PNG. Project files include all referenced images; use **Import board** to reopen them as an independent copy. Older `.yubu.json` backups remain importable.

Press the help button in the editor for shortcuts. With Pen selected and the canvas focused, Enter starts a stroke, arrows extend it and Enter finishes; Escape cancels. Pan supports space-drag and keyboard arrows. Full editing needs a window at least 1024 pixels wide; the library and export remain available on narrow screens.

Local storage and recovery checkpoints share your browser's failure domain. Keep downloaded backups after important sessions. Offline editing works after the app is loaded; a fresh offline app launch is not included. If storage is blocked, an explicitly accepted temporary session offers editing and export without claiming to save locally.

## Verify and build

```sh
npm test
npm run lint
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

Browser tests use isolated profiles at port 4173 with synthetic data, separate from normal use at port 5173. Playwright 1.56.1 is pinned because newer browser bundles do not support this macOS 13 host; its WebKit build is frozen. See the verification report for exact versions and remaining native-browser release gates. Production header defaults are supplied in `public/_headers`; a host must support that format or configure equivalent headers. No deployment has been performed.

## Development and delivery

Read [frontend conventions](FRONTEND_CONVENTIONS.md), the [SDLC pack](docs/software-design/yubu-visual-canvas/README.md), and [implementation progress](docs/software-design/yubu-visual-canvas/implementation-progress.md). Work is split into local tickets and stacked feature branches; each branch's focused diff is against its predecessor. The final branch includes the complete local candidate.

Original prototype work was preserved in commit `7ca6212` before replacement. No user documents were reset or migrated from an invented legacy format.

### Editable template library

Choose **Explore templates** from Home or **Templates** in the editor. Preview/search 19 local templates, create an independent board, or add a template to the current board as one undo step. Cloud/BPMN/attributed/floor-plan templates remain follow-on design; included scenes are original and fully editable.

Template content is versioned in `src/features/templates`. After an intentional seed update, run `npm run templates:manifest` using the project Node version and review the regenerated SHA-256 manifest alongside the scene changes. Run unit and browser checks before shipping. See [template implementation evidence](docs/software-design/yubu-visual-canvas/template-library/implementation-progress.md).

### Noir appearance and infographic shapes

Use **Appearance → Dark** on Home or in the editor for pure-black site panels and canvas. **System** follows your device, and your choice persists locally. Shape and image colors remain authored. In **Export**, SVG/PNG offer Transparent, Light or Dark paper; Dark is exactly #000000.

Open **Shapes and symbols** in the editor to add original Person, AI chip, Line, Bracket, Dashed rectangle or Colored bar presets. They remain editable in backups. Existing v1 boards remain readable; first native-shape promotion retains the original atomically. **Help → Download original-format backup** retrieves that snapshot, which excludes later edits. Current v2 backups require compatible Yubu versions. See [Noir implementation evidence](docs/software-design/yubu-visual-canvas/dark-mode/implementation-progress.md).

The same library now includes **Bank, Umbrella, Dollar sign, Dollar coin and Government building**. These original vector symbols support labels, outline colors, resizing, rotation, connectors, undo, local saving and SVG/PNG export. Default outlines adapt to Noir. Use **Border color** to choose a custom icon color; provider cloud icons remain in their separate library. Backups containing these symbols require a Yubu version that supports them.

### Status icons, layout pieces and emojis

**Shapes and symbols** now has 45 entries with search and Icons / Status / Arrows / Shapes / Emojis categories. Add checks, clock, alert, calendar, progress burst, minus, directional and two-way arrows, refresh, rounded card, pill, timeline dot and vertical line, slider track and quadrant grid. Slider tracks and grids are static editable diagram shapes.

Emojis include China, United States, European Union, Uganda, South Sudan and DR Congo flags, plus check, warning, calendar, money, idea and celebration. They insert as editable text; use Font size to scale the glyph. Wrapping keeps flags and joined emoji sequences intact. Emoji artwork depends on the device font, including in exported files. New native shapes require this updated Yubu version. See [reference coverage and verification](docs/software-design/yubu-visual-canvas/icon-library/reference-expansion.md).

### Cloud icons

Open a board and click **Cloud icons** (cloud button at the top of the left toolbar). Browse/search **305 AWS service entries** and **261 Google Cloud entries**, filter by provider/category/current or legacy edition, and save favorites. Select a result to insert it at the viewport center as a PNG-backed image in one undo step. Move, resize, rotate, connect and name it with existing image controls. Artwork is embedded in saving and backups; no external icon service is needed. The catalog becomes available offline after its first load in the session. Refresh the app if the new button is absent.

These are provider PNG images, preserving original colors, not editable vector paths. Application/LLM logos, remaining AWS resource variants and architecture boundary presets remain planned. See [implementation and verification](docs/software-design/yubu-visual-canvas/icon-library/implementation-progress.md) and `/CLOUD_ICON_NOTICES.txt`.
