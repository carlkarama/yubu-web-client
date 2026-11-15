import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { backupSchema } from '../src/features/export/portableBackup';
async function blank(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  await expect(page.getByRole('application')).toBeVisible();
}
async function library(page: Page) {
  await page.getByRole('button', { name: 'Cloud icons', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Cloud icons', exact: true });
  await expect(dialog.getByRole('textbox', { name: 'Search icons', exact: true })).toBeVisible();
  return dialog;
}
async function add(page: Page, query: string, name: string) {
  const dialog = await library(page);
  await dialog.getByRole('textbox', { name: 'Search icons', exact: true }).fill(query);
  await dialog.getByRole('button', { name, exact: true }).click();
  await expect(dialog).not.toBeVisible();
}
async function backup(page: Page) {
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const path = await (await pending).path();
  if (!path) throw Error('Missing download');
  const file = backupSchema.parse(JSON.parse(await readFile(path, 'utf8')));
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  return { file, path };
}
test('discoverable cloud library searches providers editions and favorites without modifying the board', async ({
  page,
}) => {
  await blank(page);
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
  const dialog = await library(page);
  await expect(dialog.getByRole('status')).toContainText('566 icons');
  await dialog.getByRole('textbox', { name: 'Search icons', exact: true }).fill('EC2');
  await expect(
    dialog.getByRole('button', { name: 'Insert AWS Amazon EC2', exact: true }),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Favorite AWS Amazon EC2', exact: true }).click();
  await dialog.getByRole('combobox', { name: 'Collection', exact: true }).selectOption('favorites');
  await expect(dialog.getByRole('status')).toContainText('1 icon');
  await dialog.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await dialog
    .getByRole('combobox', { name: 'Provider', exact: true })
    .selectOption('Google Cloud');
  await dialog.getByRole('combobox', { name: 'Edition', exact: true }).selectOption('legacy');
  await expect(dialog.getByRole('status')).toContainText('216 icons');
  await dialog.getByRole('textbox', { name: 'Search icons', exact: true }).fill('zzz missing icon');
  await expect(dialog.getByText('No icons here yet.', { exact: false })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Cloud icons', exact: true })).toBeFocused();
  expect((await backup(page)).file.document.scene.elements).toHaveLength(0);
  await page.reload();
  const again = await library(page);
  await again.getByRole('combobox', { name: 'Collection', exact: true }).selectOption('favorites');
  await expect(
    again.getByRole('button', { name: 'Insert AWS Amazon EC2', exact: true }),
  ).toBeVisible();
});
test('cloud artwork inserts in one undo step deduplicates assets connects and survives reload and clean-profile export', async ({
  page,
  browser,
}) => {
  await blank(page);
  await add(page, 'EC2', 'Insert AWS Amazon EC2');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await add(page, 'EC2', 'Insert AWS Amazon EC2');
  await add(page, 'Cloud Run', 'Insert Google Cloud Cloud Run');
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await expect(page.getByRole('status').filter({ hasText: 'Saved locally' })).toBeVisible();
  await page.reload();
  const before = (await backup(page)).file;
  expect(before.assets).toHaveLength(2);
  expect(
    before.document.scene.elements.every(
      (e) => e.kind === 'image' && Math.max(e.width, e.height) === 64,
    ),
  ).toBe(true);
  const elements = before.document.scene.elements;
  await page.getByText('Connect with keyboard', { exact: true }).click();
  await page.getByLabel('Connector source').selectOption(elements[0].id);
  await page.getByLabel('Connector destination').selectOption(elements[2].id);
  await page.getByRole('button', { name: 'Connect elements', exact: true }).click();
  const result = await backup(page);
  expect(result.file.document.scene.connectors).toHaveLength(1);
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.route(/\/(awsIcons|googleIcons)/, (route) => route.abort());
    await other.goto('http://127.0.0.1:4173');
    const chooser = other.waitForEvent('filechooser');
    await other.getByRole('button', { name: 'Import board', exact: true }).click();
    await (await chooser).setFiles(result.path);
    await expect(other.getByRole('listitem')).toHaveCount(4);
    const restored = (await backup(other)).file;
    expect(restored.assets.map((a) => a.dataBase64).sort()).toEqual(
      result.file.assets.map((a) => a.dataBase64).sort(),
    );
    await other.unroute(/\/(awsIcons|googleIcons)/);
    await add(other, 'EC2', 'Insert AWS Amazon EC2');
    expect((await backup(other)).file.assets).toHaveLength(2);
    await other.getByRole('button', { name: 'Export', exact: true }).click();
    await other.getByRole('button', { name: /^SVG / }).click();
    const download = other.waitForEvent('download');
    await other.getByRole('button', { name: 'Download', exact: true }).click();
    const svgPath = await (await download).path();
    const svg = await readFile(svgPath!, 'utf8');
    expect(svg.match(/data:image\/png;base64,/g)).toHaveLength(4);
    expect(svg).not.toMatch(/https?:\/\/(?!www.w3.org)/);
    await other.getByRole('button', { name: 'Close', exact: true }).click();
    await other.getByRole('button', { name: 'Export', exact: true }).click();
    await other.getByRole('button', { name: /^PNG / }).click();
    const pngDownload = other.waitForEvent('download');
    await other.getByRole('button', { name: 'Download', exact: true }).click();
    const pngPath = await (await pngDownload).path();
    expect((await readFile(pngPath!)).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  } finally {
    await context.close();
  }
});
test('loaded cloud packs insert offline and remain accessible in light and noir', async ({
  page,
  context,
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (
      !r.url().startsWith('http://127.0.0.1:4173') &&
      !r.url().startsWith('data:') &&
      !r.url().startsWith('blob:')
    )
      external.push(r.url());
  });
  await blank(page);
  let dialog = await library(page);
  const axe = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect((await axe()).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
  dialog = await library(page);
  expect((await axe()).violations).toEqual([]);
  await context.setOffline(true);
  await dialog.getByRole('textbox', { name: 'Search icons', exact: true }).fill('BigQuery');
  await dialog.getByRole('button', { name: 'Insert Google Cloud BigQuery', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(page.locator('.canvas-surface image')).toHaveAttribute(
    'href',
    /^data:image\/png;base64,/,
  );
  const decoded = await page.locator('.canvas-surface image').evaluate(async (element) => {
    const image = new Image();
    image.src = element.getAttribute('href') || '';
    await image.decode();
    return image.naturalWidth;
  });
  expect(decoded).toBeGreaterThan(0);
  await expect(page.getByRole('status').filter({ hasText: 'Saved locally' })).toBeVisible();
  await context.setOffline(false);
  expect(external).toEqual([]);
});
test('failed catalog loading leaves the board usable and gives a retry path', async ({ page }) => {
  await blank(page);
  await page.route(/\/(awsIcons|googleIcons)\.json/, (route) => route.abort());
  await page.getByRole('button', { name: 'Cloud icons', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Cloud icons could not load');
  await page.unroute(/\/(awsIcons|googleIcons)\.json/);
  await page.getByRole('button', { name: 'Retry loading icons', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Search icons', exact: true })).toBeVisible();
});

test('every published provider PNG decodes without an external request', async ({ page }) => {
  await blank(page);
  await library(page);
  const result = await page.evaluate(async () => {
    const urls = [
      '/src/features/cloud-icons/awsIcons.json',
      '/src/features/cloud-icons/googleIcons.json',
    ];
    let count = 0;
    for (const url of urls) {
      const entries: { image: string; pixelWidth: number; pixelHeight: number }[] = await (
        await fetch(url)
      ).json();
      for (const entry of entries) {
        const bytes = Uint8Array.from(atob(entry.image.split(',')[1]), (char) =>
          char.charCodeAt(0),
        );
        const blob = new Blob([bytes], { type: 'image/png' });
        const image = await createImageBitmap(blob);
        if (image.width !== entry.pixelWidth || image.height !== entry.pixelHeight)
          throw Error('Image dimensions mismatch');
        image.close();
        count++;
      }
    }
    return count;
  });
  expect(result).toBe(566);
});
test('cloud icon quota failure keeps the draft portable and retries the real save', async ({
  page,
}) => {
  await blank(page);
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    Reflect.set(window, 'restoreCloudWrites', () => {
      IDBObjectStore.prototype.put = original;
    });
    IDBObjectStore.prototype.put = function (value, key) {
      if (this.name === 'documents') throw new DOMException('Fixture quota', 'QuotaExceededError');
      return key === undefined ? original.call(this, value) : original.call(this, value, key);
    };
  });
  await add(page, 'EC2', 'Insert AWS Amazon EC2');
  await expect(page.getByText(/storage is full/i)).toBeVisible();
  const draft = (await backup(page)).file;
  expect(draft.document.scene.elements).toHaveLength(1);
  expect(draft.assets).toHaveLength(1);
  await page.evaluate(() => Reflect.get(window, 'restoreCloudWrites')());
  await page.getByRole('button', { name: 'Retry save', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Saved locally' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(1);
});
