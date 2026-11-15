import { expect, it } from 'vitest';
import { rasterBlob, rasterBuffer, cachedRasterDataUrl } from './rasterBytes';
it('keeps bytes immutable and usable when the browser cannot reread Blob bodies offline', async () => {
  const source = new Uint8Array([1, 2, 3]);
  const blob = rasterBlob(source, 'image/png');
  source[0] = 9;
  Object.defineProperty(blob, 'arrayBuffer', {
    value: () => Promise.reject(new Error('Offline Blob I/O')),
  });
  const bytes = await rasterBuffer(blob);
  expect([...new Uint8Array(bytes)]).toEqual([1, 2, 3]);
  new Uint8Array(bytes)[0] = 8;
  expect([...new Uint8Array(await rasterBuffer(blob))]).toEqual([1, 2, 3]);
  expect(cachedRasterDataUrl(blob)).toBe('data:image/png;base64,AQID');
});
