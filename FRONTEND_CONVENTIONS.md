# Frontend conventions

App composition belongs in `src/app`, with the Vite entry at `src/main.tsx`. Workflows own their modules under `src/features`: documents (canonical data/validation and local persistence), editor (SVG rendering, input, selection/history and properties), templates (original seed scenes), export (portable/visual output). `shared/ui` owns only controls used by multiple features.

Components use PascalCase.tsx, hooks use usePascalCase.ts, pure rules/storage modules use lowerCamelCase.ts, and tests are colocated. Domain code does not import React, storage or network clients. UI accesses persisted data through documents/storage; parsed external values enter as unknown. The canonical scene has one authoritative owner; camera, gesture previews and undo state are session state. Templates use the editor's narrow pure scene-construction helpers; they do not mount or hold an editor instance.

Keep relative imports, React 19, Vite and Tailwind. Feature styles use the existing Tailwind pipeline with scoped component classes where large interaction surfaces benefit from consistent styling. Inter is bundled locally. No content telemetry, remote fonts or third-party canvas service is introduced.

Original prototype files are preserved by commit `7ca6212`; they may be removed from the active source tree only after their replacement is runnable. Add new features inside their owner instead of extending global component/type/store buckets.

Tests assert geometry, identity/reference integrity, transactional saving, recovery and visible workflows. Use Node 22 (`.nvmrc`), `npm test`, `npm run build`, `npm run lint`, and `npm run test:e2e`. Browser tests and fixtures live in `tests` because they cross feature boundaries.
