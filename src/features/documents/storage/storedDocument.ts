import { rasterBlob, rasterBuffer } from './rasterBytes';
import { z } from '../../../shared/lib/schemaValidation';
import {
  DocumentError,
  validateFile,
  type BoardFile,
  type BoardDocument,
} from '../domain/document';
const assetFields = {
  id: z.string().uuid(),
  mime: z.enum(['image/png', 'image/jpeg', 'image/webp']),
  byteLength: z.number().int().nonnegative(),
  pixelWidth: z.number().int().positive(),
  pixelHeight: z.number().int().positive(),
};
const storedAssetSchema = z.union([
  z.object({ ...assetFields, bytes: z.instanceof(ArrayBuffer) }).strict(),
  z.object({ ...assetFields, blob: z.instanceof(Blob) }).strict(),
]);
const storedSchema = z
  .object({ document: z.unknown(), assets: z.array(storedAssetSchema).max(2000) })
  .strict();
type BinaryAsset = {
  id: string;
  mime: 'image/png' | 'image/jpeg' | 'image/webp';
  byteLength: number;
  pixelWidth: number;
  pixelHeight: number;
  bytes: ArrayBuffer;
};
export type StoredFile = { document: BoardDocument; assets: BinaryAsset[] };
export async function encodeStoredFile(file: BoardFile): Promise<StoredFile> {
  const referenced = new Set(
    file.document.scene.elements.flatMap((e) => (e.kind === 'image' ? [e.assetId] : [])),
  );
  const assets = await Promise.all(
    file.assets
      .filter((a) => referenced.has(a.id))
      .map(async (a) => ({
        id: a.id,
        mime: a.mime,
        byteLength: a.byteLength,
        pixelWidth: a.pixelWidth,
        pixelHeight: a.pixelHeight,
        bytes: await rasterBuffer(a.blob),
      })),
  );
  return { document: file.document, assets };
}
export function decodeStoredFile(value: unknown): BoardFile {
  const parsed = storedSchema.safeParse(value);
  if (!parsed.success)
    throw new DocumentError(
      'CORRUPT',
      'This record has invalid image data. Recover a copy or import a backup.',
    );
  const assets = parsed.data.assets.map((a) => {
    if ('blob' in a) return a;
    const { bytes, ...metadata } = a;
    return { ...metadata, blob: rasterBlob(new Uint8Array(bytes), a.mime) };
  });
  return validateFile(parsed.data.document, assets);
}
