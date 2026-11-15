import {
  copyFile,
  validateFile,
  DocumentError,
  limits,
  type BoardFile,
} from '../documents/domain/document';
import { sceneBounds, type Point } from '../editor/sceneCommands';

export function insertTemplate(target: BoardFile, seed: BoardFile, origin: Point) {
  validateFile(target.document, target.assets);
  const copy = copyFile(validateFile(seed.document, seed.assets));
  if (!copy.document.scene.elements.length)
    throw new Error('A blank canvas has nothing to insert. Create a new board instead.');
  if (target.document.scene.elements.length + copy.document.scene.elements.length > limits.elements)
    throw new DocumentError(
      'VALIDATION',
      `Adding this template would exceed the ${limits.elements.toLocaleString('en-US')}-element board limit. Remove some elements and try again.`,
    );
  if (
    target.document.scene.connectors.length + copy.document.scene.connectors.length >
    limits.connectors
  )
    throw new DocumentError(
      'VALIDATION',
      `Adding this template would exceed the ${limits.connectors.toLocaleString('en-US')}-connector board limit. Remove some connections and try again.`,
    );
  const bounds = sceneBounds(copy.document.scene, 0);
  const dx = origin.x - bounds.x,
    dy = origin.y - bounds.y;
  const order = [...copy.document.scene.elements, ...copy.document.scene.connectors].sort(
    (a, b) => a.zIndex - b.zIndex || a.id.localeCompare(b.id),
  );
  const base = Math.max(
    0,
    ...target.document.scene.elements.map((e) => e.zIndex),
    ...target.document.scene.connectors.map((c) => c.zIndex),
  );
  const z = new Map(order.map((e, i) => [e.id, base + i + 1]));
  const elements = copy.document.scene.elements.map((e) => ({
    ...e,
    x: e.x + dx,
    y: e.y + dy,
    zIndex: z.get(e.id) ?? base + 1,
  }));
  const file = validateFile(
    {
      ...target.document,
      scene: {
        elements: [...target.document.scene.elements, ...elements],
        connectors: [
          ...target.document.scene.connectors,
          ...copy.document.scene.connectors.map((c) => ({ ...c, zIndex: z.get(c.id) ?? base + 1 })),
        ],
      },
    },
    [...target.assets, ...copy.assets],
  );
  return { file, ids: elements.map((e) => e.id) };
}
