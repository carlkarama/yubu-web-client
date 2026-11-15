// WebKit's offline mode cannot reread Blob bodies, even for freshly created memory Blobs.
// Retain immutable bytes at the storage boundary; weak keys follow the asset/history lifetime.
const memory = new WeakMap<Blob, { bytes: ArrayBuffer; dataUrl?: string }>();
export function rasterBlob(bytes: Uint8Array, mime: string): Blob {
  const snapshot = new Uint8Array(bytes).buffer;
  const blob = new Blob([snapshot], { type: mime });
  memory.set(blob, { bytes: snapshot });
  return blob;
}
export async function rasterBuffer(blob: Blob): Promise<ArrayBuffer> {
  let record = memory.get(blob);
  if (!record) {
    record = { bytes: await blob.arrayBuffer() };
    memory.set(blob, record);
  }
  return record.bytes.slice(0);
}
export function bytesBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
export function cachedRasterDataUrl(blob: Blob): string | null {
  const record = memory.get(blob);
  if (!record) return null;
  record.dataUrl ??= `data:${blob.type};base64,${bytesBase64(new Uint8Array(record.bytes))}`;
  return record.dataUrl;
}
