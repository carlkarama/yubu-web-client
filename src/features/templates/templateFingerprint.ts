import type { BoardFile } from '../documents/domain/document';

// UUIDs and creation timestamps describe an instance, not the published seed content.
export function templateContent(file: BoardFile): string {
  const ids = new Map(
    [...file.document.scene.elements, ...file.document.scene.connectors, ...file.assets].map(
      (e, i) => [e.id, String(i)],
    ),
  );
  return JSON.stringify({
    schemaVersion: file.document.schemaVersion,
    scene: {
      elements: file.document.scene.elements.map((e) => ({
        ...e,
        id: ids.get(e.id),
        parentFrameId: e.parentFrameId ? ids.get(e.parentFrameId) : null,
        ...(e.kind === 'image' ? { assetId: ids.get(e.assetId) } : {}),
      })),
      connectors: file.document.scene.connectors.map((c) => ({
        ...c,
        id: ids.get(c.id),
        sourceId: ids.get(c.sourceId),
        targetId: ids.get(c.targetId),
      })),
    },
    assets: file.assets.map((a) => ({
      id: ids.get(a.id),
      mime: a.mime,
      byteLength: a.byteLength,
      pixelWidth: a.pixelWidth,
      pixelHeight: a.pixelHeight,
    })),
  });
}
export async function templateDigest(file: BoardFile): Promise<string> {
  const hash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(templateContent(file)),
  );
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
