import { rasterBlob, rasterBuffer } from '../documents/storage/rasterBytes';
import {
  DocumentError,
  limits,
  validateFile,
  type Asset,
  type BoardFile,
} from '../documents/domain/document';
import { readRaster } from '../documents/storage/rasterAssets';
import type { CloudIcon } from './cloudCatalog';
import type { Point } from '../editor/sceneCommands';
export async function imageDigest(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await rasterBuffer(blob));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
export async function insertCloudIcon(target: BoardFile, icon: CloudIcon, origin: Point) {
  validateFile(target.document, target.assets);
  if (target.document.scene.elements.length >= limits.elements)
    throw new DocumentError(
      'VALIDATION',
      'This board has reached its 2,000-element limit. Remove an element and try again.',
    );
  const prefix = 'data:image/png;base64,';
  if (!icon.image.startsWith(prefix))
    throw new DocumentError('VALIDATION', 'This cloud icon is unavailable.');
  const bytes = Uint8Array.from(atob(icon.image.slice(prefix.length)), (char) =>
    char.charCodeAt(0),
  );
  const blob = rasterBlob(bytes, 'image/png');
  if (blob.size !== icon.byteLength || (await imageDigest(blob)) !== icon.sha256)
    throw new DocumentError('VALIDATION', 'This cloud icon failed its integrity check.');
  let asset: Asset | undefined;
  for (const candidate of target.assets) {
    if (
      candidate.mime === 'image/png' &&
      candidate.byteLength === blob.size &&
      (await imageDigest(candidate.blob)) === icon.sha256
    ) {
      asset = candidate;
      break;
    }
  }
  if (!asset) asset = await readRaster(blob);
  if (asset.pixelWidth !== icon.pixelWidth || asset.pixelHeight !== icon.pixelHeight)
    throw new DocumentError('VALIDATION', 'This cloud icon has unexpected dimensions.');
  const width = (64 * icon.pixelWidth) / Math.max(icon.pixelWidth, icon.pixelHeight);
  const height = (64 * icon.pixelHeight) / Math.max(icon.pixelWidth, icon.pixelHeight);
  const element = {
    id: crypto.randomUUID(),
    kind: 'image' as const,
    x: origin.x - width / 2,
    y: origin.y - height / 2,
    width,
    height,
    rotation: 0,
    zIndex: Date.now(),
    parentFrameId: null,
    assetId: asset.id,
    altText: `${icon.provider}: ${icon.name}${icon.legacy ? ' (legacy console)' : ''}`,
  };
  const file = validateFile(
    {
      ...target.document,
      scene: { ...target.document.scene, elements: [...target.document.scene.elements, element] },
    },
    target.assets.some((a) => a.id === asset.id) ? target.assets : [...target.assets, asset],
  );
  return { file, element };
}
