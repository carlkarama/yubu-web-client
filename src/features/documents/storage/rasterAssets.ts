import { DocumentError, limits, type Asset } from '../domain/document';

function dimensions(data: Uint8Array): [number, number] | null {
  const v = new DataView(data.buffer, data.byteOffset, data.byteLength);
  if (data.length >= 24 && data[0] === 137 && data[1] === 80 && data[2] === 78 && data[3] === 71)
    return [v.getUint32(16), v.getUint32(20)];
  if (data.length >= 4 && data[0] === 255 && data[1] === 216) {
    let i = 2;
    while (i + 8 < data.length) {
      if (data[i] !== 255) {
        i++;
        continue;
      }
      const marker = data[i + 1];
      if (marker === 216 || marker === 217) {
        i += 2;
        continue;
      }
      const length = v.getUint16(i + 2);
      if (length < 2) break;
      if ([192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207].includes(marker))
        return [v.getUint16(i + 7), v.getUint16(i + 5)];
      i += length + 2;
    }
  }
  if (
    data.length >= 30 &&
    String.fromCharCode(...data.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...data.slice(8, 12)) === 'WEBP'
  ) {
    const type = String.fromCharCode(...data.slice(12, 16));
    if (type === 'VP8X')
      return [
        1 + data[24] + (data[25] << 8) + (data[26] << 16),
        1 + data[27] + (data[28] << 8) + (data[29] << 16),
      ];
    if (type === 'VP8 ') return [v.getUint16(26, true) & 0x3fff, v.getUint16(28, true) & 0x3fff];
    if (type === 'VP8L' && data[20] === 47) {
      const bits = v.getUint32(21, true);
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
    }
  }
  return null;
}
export async function readRaster(
  blob: Blob,
  assetId: string = crypto.randomUUID(),
): Promise<Asset> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(blob.type) || blob.size > limits.assets)
    throw new DocumentError('VALIDATION', 'Choose a PNG, JPEG or WebP image within 10 MiB.');
  const data = new Uint8Array(await blob.arrayBuffer());
  const size = dimensions(data);
  if (!size || size[0] < 1 || size[1] < 1 || size[0] * size[1] > limits.pixels)
    throw new DocumentError('VALIDATION', 'Image is invalid or exceeds 16 megapixels.');
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(blob);
  } catch {
    throw new DocumentError('VALIDATION', 'This image could not be decoded.');
  }
  const { width, height } = bitmap;
  bitmap.close();
  if (
    width * height > limits.pixels ||
    ((width !== size[0] || height !== size[1]) && (width !== size[1] || height !== size[0]))
  )
    throw new DocumentError('VALIDATION', 'Image dimensions do not match its header.');
  const mime =
    blob.type === 'image/png'
      ? 'image/png'
      : blob.type === 'image/jpeg'
        ? 'image/jpeg'
        : 'image/webp';
  return {
    id: assetId,
    mime,
    byteLength: blob.size,
    pixelWidth: width,
    pixelHeight: height,
    blob: new Blob([data], { type: mime }),
  };
}
export async function blobBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
