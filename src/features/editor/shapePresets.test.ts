import { describe, expect, it } from 'vitest';
import { presetElement, shapePresets } from './shapePresets';
import { newDocument, validateFile } from '../documents/domain/document';
import { duplicateSelection } from './sceneCommands';
import { backupBlob, importBackup } from '../export/portableBackup';

describe('reference symbol catalog', () => {
  it('keeps every preset valid through duplication and portable backup', async () => {
    const elements = shapePresets.map((p) => presetElement(p.id));
    const scene = { elements, connectors: [] };
    const copied = duplicateSelection(
      scene,
      elements.map((e) => e.id),
    );
    const file = validateFile(newDocument('Reference pieces', copied.scene), []);
    const restored = await importBackup(await backupBlob(file));
    expect(restored.document.scene.elements.map((e) => ({ ...e, id: '' }))).toEqual(
      copied.scene.elements.map((e) => ({ ...e, id: '' })),
    );
    expect(new Set(elements.map((e) => e.id)).size).toBe(shapePresets.length);
  });
  it('uses editable text for complete flag emoji sequences', () => {
    expect(presetElement('emoji-china')).toMatchObject({ kind: 'text', text: '🇨🇳' });
    expect(presetElement('emoji-eu')).toMatchObject({ kind: 'text', text: '🇪🇺' });
    expect(() => presetElement('untrusted-shape')).toThrow();
  });
});
