import { rasterBlob } from '../documents/storage/rasterBytes';
import { z } from '../../shared/lib/schemaValidation';
import {
  copyFile,
  documentSchema,
  DocumentError,
  limits,
  validateFile,
  type BoardFile,
  type Asset,
} from '../documents/domain/document';
import { blobBase64, readRaster } from '../documents/storage/rasterAssets';
const assetSchema = z
  .object({
    id: z.string().uuid(),
    mime: z.enum(['image/png', 'image/jpeg', 'image/webp']),
    byteLength: z.number().int().nonnegative().max(limits.assets),
    pixelWidth: z.number().int().positive(),
    pixelHeight: z.number().int().positive(),
    dataBase64: z
      .string()
      .max(Math.ceil(limits.assets / 3) * 4)
      .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/),
  })
  .strict();
export const backupSchema = z
  .object({
    format: z.literal('yubu'),
    schemaVersion: z.union([z.literal(1), z.literal(2)]),
    exportedAt: z.string().datetime(),
    document: documentSchema,
    assets: z.array(assetSchema).max(2000),
  })
  .strict()
  .refine(
    (file) => file.schemaVersion === file.document.schemaVersion,
    'Backup and document versions must agree.',
  );
export async function backupBlob(file: BoardFile): Promise<Blob> {
  const valid = validateFile(file.document, file.assets);
  const used = new Set(
    valid.document.scene.elements.flatMap((e) => (e.kind === 'image' ? [e.assetId] : [])),
  );
  const assets = await Promise.all(
    valid.assets
      .filter((a) => used.has(a.id))
      .map(async (a) => ({
        id: a.id,
        mime: a.mime,
        byteLength: a.byteLength,
        pixelWidth: a.pixelWidth,
        pixelHeight: a.pixelHeight,
        dataBase64: await blobBase64(a.blob),
      })),
  );
  const blob = new Blob(
    [
      JSON.stringify({
        format: 'yubu',
        schemaVersion: valid.document.schemaVersion,
        exportedAt: new Date().toISOString(),
        document: valid.document,
        assets,
      }),
    ],
    { type: 'application/json' },
  );
  if (blob.size > limits.file)
    throw new DocumentError('VALIDATION', 'This backup exceeds the 20 MiB file limit.');
  return blob;
}
export async function downloadProjectFile(file: BoardFile): Promise<void> {
  downloadBlob(await backupBlob(file), `${file.document.name}.ybx`);
}
export async function importBackup(blob: Blob): Promise<BoardFile> {
  if (blob.size > limits.file)
    throw new DocumentError('VALIDATION', 'Choose a Yubu project or backup within 20 MiB.');
  let raw: unknown;
  try {
    raw = JSON.parse(await blob.text());
  } catch {
    throw new DocumentError('VALIDATION', 'This is not a valid Yubu project or backup.');
  }
  if (
    raw &&
    typeof raw === 'object' &&
    'schemaVersion' in raw &&
    raw.schemaVersion !== 1 &&
    raw.schemaVersion !== 2
  )
    throw new DocumentError(
      'UNSUPPORTED_VERSION',
      'This backup needs a different version of Yubu.',
    );
  const parsed = backupSchema.safeParse(raw);
  if (!parsed.success)
    throw new DocumentError(
      'VALIDATION',
      `Invalid Yubu backup: ${parsed.error.issues[0]?.path.join('.')} ${parsed.error.issues[0]?.message}`,
    );
  if (parsed.data.assets.reduce((sum, a) => sum + a.byteLength, 0) > limits.assets)
    throw new DocumentError('VALIDATION', 'Images exceed 10 MiB.');
  const assets: Asset[] = [];
  for (const a of parsed.data.assets) {
    const bytes = Uint8Array.from(atob(a.dataBase64), (c) => c.charCodeAt(0));
    if (bytes.length !== a.byteLength)
      throw new DocumentError('VALIDATION', 'Invalid image byte length.');
    const asset = await readRaster(rasterBlob(bytes, a.mime), a.id);
    if (asset.pixelWidth !== a.pixelWidth || asset.pixelHeight !== a.pixelHeight)
      throw new DocumentError('VALIDATION', 'Invalid image dimensions.');
    assets.push(asset);
  }
  return copyFile(validateFile(parsed.data.document, assets), parsed.data.document.name);
}
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.replace(/[\\/:*?"<>|]/g, '-');
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function rawRecordBackup(record: unknown): Promise<Blob> {
  async function serialize(value: unknown): Promise<unknown> {
    if (value instanceof ArrayBuffer)
      return {
        encoding: 'base64',
        byteLength: value.byteLength,
        dataBase64: await blobBase64(new Blob([value])),
      };
    if (value instanceof Blob) return { mime: value.type, dataBase64: await blobBase64(value) };
    if (Array.isArray(value)) return Promise.all(value.map(serialize));
    if (value && typeof value === 'object')
      return Object.fromEntries(
        await Promise.all(Object.entries(value).map(async ([key, v]) => [key, await serialize(v)])),
      );
    return value;
  }
  return new Blob(
    [
      JSON.stringify({
        format: 'yubu-raw-recovery',
        exportedAt: new Date().toISOString(),
        record: await serialize(record),
      }),
    ],
    { type: 'application/json' },
  );
}
