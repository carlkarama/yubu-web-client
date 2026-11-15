import { expect, it } from 'vitest';
import awsData from './awsIcons.json?raw';
import googleData from './googleIcons.json?raw';
import { imageDigest, insertCloudIcon } from './insertCloudIcon';
import { newDocument } from '../documents/domain/document';
import { makeElement } from '../editor/sceneCommands';
import { parseCloudCatalog, searchCloudIcons } from './cloudCatalog';
import { parseCloudPreferences } from './cloudPreferences';
const aws = parseCloudCatalog(JSON.parse(awsData));
const google = parseCloudCatalog(JSON.parse(googleData));
const icons = [...aws, ...google];
it('publishes unique, intact PNG bytes with pinned identity and bounded dimensions', async () => {
  expect(aws).toHaveLength(305);
  expect(google).toHaveLength(261);
  expect(new Set(icons.map((i) => i.id)).size).toBe(566);
  for (const icon of icons) {
    const bytes = Uint8Array.from(atob(icon.image.split(',')[1]), (char) => char.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    expect(bytes.length).toBe(icon.byteLength);
    expect(await imageDigest(new Blob([bytes], { type: 'image/png' }))).toBe(icon.sha256);
    expect(view.getUint32(16)).toBe(icon.pixelWidth);
    expect(view.getUint32(20)).toBe(icon.pixelHeight);
    expect(icon.pixelWidth * icon.pixelHeight).toBeLessThanOrEqual(16000000);
    expect(icon.sourcePath).toMatch(/\.png$/);
  }
});
it('finds services and aliases deterministically and keeps provider and edition filters explicit', () => {
  expect(searchCloudIcons(icons, 'EC2')[0].name).toBe('Amazon EC2');
  expect(searchCloudIcons(icons, 'S3').some((i) => i.name.includes('Simple Storage'))).toBe(true);
  expect(
    searchCloudIcons(icons, 'cloudsql', 'Google Cloud').some((i) => i.name === 'Cloud SQL'),
  ).toBe(true);
  expect(searchCloudIcons(icons, 'GKE', 'Google Cloud', '', 'current')[0].name).toBe(
    'Google Kubernetes Engine',
  );
  expect(searchCloudIcons(icons, '', 'AWS').every((i) => i.provider === 'AWS')).toBe(true);
  expect(searchCloudIcons(icons, '', 'Google Cloud', '', 'legacy')).toHaveLength(216);
  expect(searchCloudIcons(icons, 'unknown zzz')).toEqual([]);
  expect(searchCloudIcons([...icons].reverse(), 'database').map((i) => i.id)).toEqual(
    searchCloudIcons(icons, 'database').map((i) => i.id),
  );
});
it('bounds corrupt profile preferences and keeps recent and favorites independent', () => {
  expect(parseCloudPreferences('broken')).toEqual({ favorites: [], recent: [] });
  const parsed = parseCloudPreferences(
    JSON.stringify({
      favorites: ['a', 'a', null, ...Array.from({ length: 150 }, (_, i) => String(i))],
      recent: Array.from({ length: 30 }, (_, i) => String(i)),
    }),
  );
  expect(parsed.favorites).toHaveLength(100);
  expect(parsed.recent).toHaveLength(20);
  expect(parsed.favorites[0]).toBe('a');
});

it('rejects corrupt artwork and capacity before adding any image or changing the scene', async () => {
  const empty = { document: newDocument('Test'), assets: [] };
  await expect(
    insertCloudIcon(empty, { ...aws[0], sha256: '0'.repeat(64) }, { x: 0, y: 0 }),
  ).rejects.toThrow('integrity');
  expect(empty.document.scene.elements).toHaveLength(0);
  const full = {
    document: newDocument('Full', {
      elements: Array.from({ length: 2000 }, (_, i) => makeElement('rectangle', i * 10, 0)),
      connectors: [],
    }),
    assets: [],
  };
  await expect(insertCloudIcon(full, aws[0], { x: 0, y: 0 })).rejects.toThrow(
    '2,000-element limit',
  );
  expect(full.assets).toHaveLength(0);
  expect(full.document.scene.elements).toHaveLength(2000);
});
it('keeps a 5,000-entry search within the proposed 100ms p95 reference budget', () => {
  const large = Array.from({ length: 5000 }, (_, i) => ({
    ...icons[i % icons.length],
    id: `sample-${i}`,
  }));
  searchCloudIcons(large, 'database');
  const durations = Array.from({ length: 30 }, () => {
    const start = performance.now();
    searchCloudIcons(large, 'database');
    return performance.now() - start;
  }).sort((a, b) => a - b);
  expect(durations[Math.floor(durations.length * 0.95)]).toBeLessThanOrEqual(100);
});
