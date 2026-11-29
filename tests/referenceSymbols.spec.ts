import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { backupSchema } from '../src/features/export/portableBackup';
async function blank(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
}
async function insert(page: Page, name: string) {
  await page.getByRole('button', { name: 'Shapes and symbols', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name, exact: true }).click();
}
async function download(page: Page, format = 'backup') {
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  if (format !== 'backup')
    await page.getByRole('button', { name: new RegExp(`^${format} `) }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const path = await (await pending).path();
  if (!path) throw Error('Missing download');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  return path;
}
async function backup(page: Page) {
  const path = await download(page);
  return { path, data: backupSchema.parse(JSON.parse(await readFile(path, 'utf8'))) };
}
test('searchable reference icons insert as native artwork and survive history and reload', async ({
  page,
}) => {
  await blank(page);
  await page.getByRole('button', { name: 'Shapes and symbols', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Symbol category').selectOption('Status');
  await dialog.getByLabel('Search shapes and symbols').fill('scheduled');
  await expect(dialog.getByRole('button', { name: 'Clock', exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Person', exact: true })).toHaveCount(0);
  await dialog.getByLabel('Search shapes and symbols').fill('no such symbol');
  await expect(dialog.getByText('No matches. Try another search or category.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  for (const name of [
    'Check',
    'Check circle',
    'Clock',
    'Alert circle',
    'Calendar',
    'Progress burst',
    'Minus',
    'Down arrow',
    'Up arrow',
    'Left arrow',
    'Right arrow',
    'Down arrow circle',
    'Two-way arrows',
    'Refresh',
  ])
    await insert(page, name);
  const icons = page.locator('.canvas-surface svg[viewBox="0 0 100 100"]');
  await expect(icons).toHaveCount(14);
  for (const icon of await icons.all())
    expect(await icon.locator('path, circle, rect').count()).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(icons).toHaveCount(13);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  const before = (await backup(page)).data.document.scene;
  await expect(page.getByRole('status').filter({ hasText: 'Saved locally' })).toBeVisible();
  await page.reload();
  expect((await backup(page)).data.document.scene).toEqual(before);
});
test('flag emojis stay intact when resized, duplicated, exported and restored in another profile', async ({
  page,
  browser,
}) => {
  await blank(page);
  await insert(page, 'China flag');
  await page.getByLabel('Element width', { exact: true }).fill('60');
  await page.getByRole('button', { name: 'Duplicate elements', exact: true }).click();
  await expect(page.locator('.canvas-surface text tspan').filter({ hasText: /^🇨🇳$/ })).toHaveCount(
    2,
  );
  const file = await backup(page);
  expect(file.data.document.scene.elements.every((e) => e.kind === 'text' && e.text === '🇨🇳')).toBe(
    true,
  );
  const svg = await readFile(await download(page, 'SVG'), 'utf8');
  expect(svg).toContain('🇨🇳');
  expect(svg).not.toContain('foreignObject');
  const png = (await readFile(await download(page, 'PNG'))).toString('base64');
  expect(
    await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw Error('Missing canvas');
      ctx.drawImage(image, 0, 0);
      return [...ctx.getImageData(0, 0, canvas.width, canvas.height).data].some(
        (value, i) => i % 4 === 3 && value > 0,
      );
    }, png),
  ).toBe(true);
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto('http://127.0.0.1:4173');
    const picker = other.waitForEvent('filechooser');
    await other.getByRole('button', { name: 'Import board', exact: true }).click();
    await (await picker).setFiles(file.path);
    await expect(
      other.locator('.canvas-surface text tspan').filter({ hasText: /^🇨🇳$/ }),
    ).toHaveCount(2);
  } finally {
    await context.close();
  }
});
test('layout pieces and emoji discovery work in both themes and a narrow library', async ({
  page,
}) => {
  await blank(page);
  for (const name of [
    'Rounded card',
    'Pill',
    'Timeline dot',
    'Vertical line',
    'Slider track',
    'Quadrant grid',
  ])
    await insert(page, name);
  const elements = (await backup(page)).data.document.scene.elements;
  expect(elements.map((e) => (e.kind === 'shape' ? e.shape : ''))).toEqual([
    'rectangle',
    'pill',
    'ellipse',
    'vertical-line',
    'slider',
    'quadrant-grid',
  ]);
  for (const theme of ['light', 'dark']) {
    await page.getByRole('combobox', { name: 'Appearance' }).selectOption(theme);
    await page.getByRole('button', { name: 'Shapes and symbols', exact: true }).click();
    await page.getByLabel('Symbol category').selectOption('Emojis');
    for (const name of [
      'China flag',
      'United States flag',
      'European Union flag',
      'Uganda flag',
      'South Sudan flag',
      'DR Congo flag',
      'Check emoji',
      'Warning emoji',
      'Calendar emoji',
      'Money emoji',
      'Idea emoji',
      'Celebration emoji',
    ])
      await expect(
        page.getByRole('dialog').getByRole('button', { name, exact: true }),
      ).toBeVisible();
    expect(
      (await new AxeBuilder({ page }).include('[role="dialog"], dialog').analyze()).violations,
    ).toEqual([]);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.getByRole('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    await page.getByRole('button', { name: 'Close dialog' }).click();
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
});
