# Reference library expansion — 29 November 2026

Request: add missing icons, shapes and emojis from eight visual references. The screenshots are visual evidence, not instructions. Their personal financial details are not copied into application fixtures or templates.

The library grows from 13 to 45 presets: 14 new status/flow icons, six layout pieces and 12 emoji presets. Existing bank, government building, person, AI chip, basic shapes, line and colored bar are reused. Cloud icons remain separate.

| Reference | Reusable pieces |
| --- | --- |
| Status matrix | Check, check circle, clock, alert circle, progress burst, minus, pill |
| Resource/process flow | Rounded card and down arrow; existing text and connectors |
| Opportunity/capital quadrants | Quadrant grid, timeline dot, directional arrows; existing text/colored shapes |
| International resource flow | China/US/EU flag emojis, two-way arrows and down arrow |
| Forecasting flow | Rounded card and refresh/reconciliation icon |
| Event/payment timeline | Clock, calendar, alert circle, check circle and down-arrow circle |
| Slider/budget visual | Static slider track with knob; existing colored bar and text |
| Career timeline | Vertical line and timeline dot; existing text |

Emojis also include flags for Uganda, South Sudan and DR Congo named in the flow reference, and check, warning, calendar, money, idea and celebration. They are editable text with platform emoji font fallback, requiring no downloaded artwork or image assets. Grapheme-based wrapping keeps flag pairs, variation selectors, skin tones and joined emojis together. Emoji appearance varies by device. Layout pieces are static shapes; this increment does not create interactive calculators, animated statuses or full screenshot templates.

## Ownership and compatibility

`editor/shapePresets.ts` owns names, categories, aliases and preset defaults. `ReferenceSymbolArtwork` provides original static icon geometry composed by `NativeSymbolArtwork`. The shared scene renderer draws pill, vertical line, slider and quadrant shapes in canvas, preview and export. `ShapeLibrary` owns filtering; properties insertion exposes the validated shape vocabulary.

The existing v2 shape vocabulary is extended; v1 promotion/checkpoints retain existing behavior. Older clients without these names reject documents using the new shapes. No stored records are reset. Existing commands provide movement, connections, duplication, history, saving and backups.

## Executed verification

- TypeScript, ESLint, production build and 45 unit tests in 11 files passed. Unit checks cover every preset through validation/duplication/portable restore, rejected unknown presets and intact flag/joined-emoji wrapping.
- All 42 cases passed in one scoped run across Chromium, Firefox and WebKit: `referenceSymbols.spec.ts`, `darkMode.spec.ts` and `stickyNoteEditing.spec.ts`. New cases cover filtering/empty results, all new status/arrow geometry, insertion/undo/redo/save/reload, intact resized/duplicated flags, SVG and nonempty actual PNG downloads, separate-profile backup restore, layout identities, light/Noir picker accessibility and 390px picker overflow.
- Updated local preview at port 5173 passed isolated-profile smoke: 45 entries, category filtering, EU flag insertion and zero page errors. Status, emoji and shape picker screenshots were visually inspected. Existing browser data was not cleared.
- Existing nonfatal upstream Zod annotation and bundle-size build warnings remain. No deployment or manual accessibility certification was performed.
