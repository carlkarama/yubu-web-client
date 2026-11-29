import { expect, test, type Download, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { backupSchema } from '../src/features/export/portableBackup';

async function content(download: Download) {
  const path = await download.path();
  if (!path) throw new Error('Project download unavailable');
  return backupSchema.parse(JSON.parse(await readFile(path, 'utf8')));
}

async function save(page: Page, name = 'Save project') {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name, exact: true }).click();
  return pending;
}

test('save a .ybx project with current edits and images, then reopen and edit in a fresh profile', async ({
  page,
  browser,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  await page.getByLabel('Board name', { exact: true }).fill('Portable project');
  await page.getByLabel('Board name', { exact: true }).blur();
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==',
    'base64',
  );
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Add image', exact: true }).click();
  await (await chooser).setFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('listitem').filter({ hasText: 'pixel.png' })).toBeVisible();
  await page.getByLabel('Element type', { exact: true }).selectOption('note');
  await page.getByRole('button', { name: 'Add element', exact: true }).click();
  await page.getByLabel('Element text', { exact: true }).fill('Latest idea');
  // Saving must include the draft even when browser autosave cannot commit it.
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    };
  });
  const download = await save(page);
  expect(download.suggestedFilename()).toBe('Portable project.ybx');
  const original = await content(download);
  expect(
    original.document.scene.elements.some((element) => element.text === 'Latest idea'),
  ).toBe(true);
  expect(original.assets[0].dataBase64).toBe(png.toString('base64'));

  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto('http://127.0.0.1:4173');
    const picker = other.waitForEvent('filechooser');
    await other.getByRole('button', { name: 'Import board', exact: true }).click();
    const input = await picker;
    await expect(other.locator('input[type="file"]')).toHaveAttribute('accept', /\.ybx/);
    await input.setFiles({
      name: download.suggestedFilename(),
      mimeType: 'application/octet-stream',
      buffer: Buffer.from(JSON.stringify(original)),
    });
    await expect(other.getByRole('listitem').filter({ hasText: 'Latest idea' })).toBeVisible();
    await expect(other.getByRole('application').locator('image')).toHaveCount(1);
    await other.getByRole('listitem').filter({ hasText: 'Latest idea' }).click();
    await other.getByLabel('Element text', { exact: true }).fill('Edited after reopening');
    const reopened = await content(await save(other));
    expect(reopened.document.id).not.toBe(original.document.id);
    expect(
      reopened.document.scene.elements.some((element) => element.text === 'Edited after reopening'),
    ).toBe(true);
    expect(reopened.assets[0].dataBase64).toBe(original.assets[0].dataBase64);
  } finally {
    await context.close();
  }
});

test('library and export save .ybx; legacy backups still open and malformed projects leave the library intact', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(page.getByRole('button', { name: /Yubu project \(\.ybx\)/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const exported = await save(page, 'Download');
  expect(exported.suggestedFilename()).toBe('Untitled board.ybx');
  const original = await content(exported);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'Back to documents' }).click();
  await page.getByLabel('Actions for Untitled board', { exact: true }).click();
  const library = await save(page, 'Save project (.ybx)');
  expect(library.suggestedFilename()).toBe('Untitled board.ybx');
  expect((await content(library)).document.id).toBe(original.document.id);
  let chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import board', exact: true }).click();
  await (await chooser).setFiles({
    name: 'legacy.yubu.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(original)),
  });
  await expect(page.getByRole('application')).toBeVisible();
  await page.getByRole('button', { name: 'Back to documents' }).click();
  await expect(page.locator('.board-card')).toHaveCount(2);
  chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import board', exact: true }).click();
  await (await chooser).setFiles({
    name: 'broken.ybx',
    mimeType: 'application/octet-stream',
    buffer: Buffer.from('not a project'),
  });
  await expect(page.getByRole('alert')).toContainText('not a valid Yubu project');
  await expect(page.locator('.board-card')).toHaveCount(2);
});
