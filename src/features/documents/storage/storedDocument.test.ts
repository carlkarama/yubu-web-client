import { it, expect } from 'vitest';
import { newDocument, type BoardFile } from '../domain/document';
import { encodeStoredFile, decodeStoredFile } from './storedDocument';
it('stores binary image bytes and reads both byte records and earlier Blob records', async () => {
  const assetId = crypto.randomUUID();
  const blob = new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' });
  const file: BoardFile = {
    document: newDocument('Image', {
      elements: [
        {
          id: crypto.randomUUID(),
          kind: 'image',
          x: 0,
          y: 0,
          width: 1,
          height: 1,
          rotation: 0,
          zIndex: 0,
          parentFrameId: null,
          assetId,
          altText: 'Image',
        },
      ],
      connectors: [],
    }),
    assets: [
      {
        id: assetId,
        mime: 'image/png',
        byteLength: blob.size,
        pixelWidth: 1,
        pixelHeight: 1,
        blob,
      },
    ],
  };
  const encoded = await encodeStoredFile(file);
  expect(encoded.assets[0]).not.toHaveProperty('blob');
  expect(encoded.assets[0].bytes).toBeInstanceOf(ArrayBuffer);
  const restored = decodeStoredFile(encoded);
  expect(restored.document).toEqual(file.document);
  expect(await restored.assets[0].blob.arrayBuffer()).toEqual(await blob.arrayBuffer());
  expect(await decodeStoredFile(file).assets[0].blob.arrayBuffer()).toEqual(
    await blob.arrayBuffer(),
  );
});
