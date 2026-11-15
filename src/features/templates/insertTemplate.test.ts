import { expect, it } from 'vitest';
import { instantiateTemplate } from './templateCatalog';
import { insertTemplate } from './insertTemplate';
import { sceneBounds } from '../editor/sceneCommands';
import { commitHistory, initialHistory, redoHistory, undoHistory } from '../editor/sceneHistory';
import { validateFile, type Asset } from '../documents/domain/document';

it('merges fresh identities, internal bindings and frame memberships without changing either source', () => {
  const target = instantiateTemplate('org-chart');
  const seed = instantiateTemplate('scamper');
  const snapshot = JSON.stringify([target, seed]);
  const next = insertTemplate(target, seed, { x: -900, y: -450 });
  expect(JSON.stringify([target, seed])).toBe(snapshot);
  expect(next.file.document.id).toBe(target.document.id);
  expect(next.file.document.scene.elements.slice(0, target.document.scene.elements.length)).toEqual(
    target.document.scene.elements,
  );
  const ids = new Set(next.ids);
  expect(seed.document.scene.elements.every((e) => !ids.has(e.id))).toBe(true);
  const added = next.file.document.scene.elements.filter((e) => ids.has(e.id));
  expect(added.filter((e) => e.parentFrameId).every((e) => ids.has(e.parentFrameId ?? ''))).toBe(
    true,
  );
  expect(sceneBounds({ elements: added, connectors: [] }, 0).x).toBe(-900);
  expect(sceneBounds({ elements: added, connectors: [] }, 0).y).toBe(-450);
  expect(validateFile(next.file.document, next.file.assets)).toEqual(next.file);
});
it('is one asset-aware history command and preserves the original graph on undo/redo', () => {
  const target = instantiateTemplate('flowchart');
  const seed = instantiateTemplate('concept-map');
  const next = insertTemplate(target, seed, { x: 100, y: 200 });
  const before = { scene: target.document.scene, assets: target.assets };
  const after = { scene: next.file.document.scene, assets: next.file.assets };
  const h = commitHistory(initialHistory(before), after);
  expect(undoHistory(h).present).toEqual(before);
  expect(redoHistory(undoHistory(h)).present).toEqual(after);
  expect(
    after.scene.connectors
      .slice(target.document.scene.connectors.length)
      .every((c) => next.ids.includes(c.sourceId) && next.ids.includes(c.targetId)),
  ).toBe(true);
});
it('rejects combined capacity and blank insertion atomically', () => {
  const seed = instantiateTemplate('org-chart');
  const target = instantiateTemplate('blank');
  const sample = seed.document.scene.elements[0];
  target.document.scene.elements = Array.from({ length: 2000 }, () => ({
    ...sample,
    id: crypto.randomUUID(),
  }));
  const snapshot = JSON.stringify(target);
  expect(() => insertTemplate(target, seed, { x: 0, y: 0 })).toThrow();
  expect(JSON.stringify(target)).toBe(snapshot);
  expect(() =>
    insertTemplate(instantiateTemplate('blank'), instantiateTemplate('blank'), { x: 0, y: 0 }),
  ).toThrow('nothing to insert');
});
it('clones raster IDs and restores asset subsets through undo without flattening the scene', () => {
  const seed = instantiateTemplate('blank'),
    target = instantiateTemplate('blank');
  const blob = new Blob(['fixture'], { type: 'image/png' });
  const asset: Asset = {
    id: crypto.randomUUID(),
    blob,
    mime: 'image/png',
    byteLength: blob.size,
    pixelWidth: 1,
    pixelHeight: 1,
  };
  seed.assets = [asset];
  seed.document.scene.elements = [
    {
      id: crypto.randomUUID(),
      kind: 'image',
      x: 0,
      y: 0,
      width: 50,
      height: 50,
      rotation: 0,
      zIndex: 0,
      parentFrameId: null,
      assetId: asset.id,
      altText: 'Fixture',
    },
  ];
  const next = insertTemplate(target, seed, { x: 0, y: 0 });
  expect(next.file.assets[0].id).not.toBe(asset.id);
  const el = next.file.document.scene.elements[0];
  expect(el.kind === 'image' && el.assetId).toBe(next.file.assets[0].id);
  const h = commitHistory(initialHistory({ scene: target.document.scene, assets: target.assets }), {
    scene: next.file.document.scene,
    assets: next.file.assets,
  });
  expect(undoHistory(h).present.assets).toEqual([]);
  expect(redoHistory(undoHistory(h)).present.assets).toHaveLength(1);
});
