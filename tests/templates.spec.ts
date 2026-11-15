import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { backupBlob, backupSchema } from '../src/features/export/portableBackup';
import { instantiateTemplate } from '../src/features/templates/templateCatalog';

async function library(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore templates', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Template library' })).toBeVisible();
}
async function preview(page: Page, id: string) {
  await page.locator(`[data-template="${id}"]`).click();
  await expect(
    page
      .getByRole('dialog', { name: 'Template library' })
      .getByRole('button', { name: 'Create new board', exact: true }),
  ).toBeVisible();
}
async function saved(page: Page) {
  await expect(page.getByRole('status').filter({ hasText: 'Saved locally' })).toBeVisible();
}
async function backup(page: Page) {
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const file = await (await pending).path();
  if (!file) throw Error('Download unavailable');
  const result = backupSchema.parse(JSON.parse(await readFile(file, 'utf8')));
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  return { result, file };
}
test('gallery search, preview navigation and independent durable template creation', async ({
  page,
}) => {
  await library(page);
  await expect(page.locator('.gallery-card')).toHaveCount(19);
  const input = page.getByRole('textbox', { name: 'Search templates' });
  await input.fill('organization chart');
  await expect(page.locator('.gallery-card')).toHaveCount(1);
  await preview(page, 'org-chart');
  await page.getByRole('button', { name: 'Zoom in preview' }).click();
  await expect(page.locator('.preview-zoom')).toContainText('140%');
  await page.getByRole('button', { name: 'Back to templates' }).click();
  await expect(input).toHaveValue('organization chart');
  await expect(page.locator('[data-template="org-chart"]')).toBeFocused();
  await preview(page, 'org-chart');
  await page.getByRole('textbox', { name: 'Board name' }).fill('My team map');
  await page
    .getByRole('dialog', { name: 'Template library' })
    .getByRole('button', { name: 'Create new board', exact: true })
    .click();
  await expect(page.getByRole('application')).toBeVisible();
  const org = instantiateTemplate('org-chart').document.scene;
  const count = org.elements.length + org.connectors.length;
  await expect(page.getByRole('listitem')).toHaveCount(count);
  await saved(page);
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Board name' })).toHaveValue('My team map');
  await expect(page.getByRole('listitem')).toHaveCount(count);
  const { result } = await backup(page);
  expect(result.document.scene.connectors).toHaveLength(6);
});
test('preview and cancelled dialog never create documents, invalid names stay actionable', async ({
  page,
}) => {
  await library(page);
  await page.getByRole('textbox', { name: 'Search templates' }).fill('not a template');
  await expect(page.getByRole('heading', { name: 'No templates found' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await preview(page, 'concept-map');
  await page.getByRole('textbox', { name: 'Board name' }).fill(' ');
  await page
    .getByRole('dialog', { name: 'Template library' })
    .getByRole('button', { name: 'Create new board', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText('1–120');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.board-card')).toHaveCount(0);
});
test('inserting a template preserves existing content and is one durable undo step', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  await page.getByLabel('Element type', { exact: true }).selectOption('note');
  await page.getByRole('button', { name: 'Add element', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Element text', exact: true })
    .fill('Keep my original idea');
  await page.getByRole('textbox', { name: 'Element text', exact: true }).blur();
  await saved(page);
  await page.getByRole('button', { name: 'Templates', exact: true }).click();
  await preview(page, 'concept-map');
  await page.getByRole('button', { name: 'Add to current board' }).click();
  const concept = instantiateTemplate('concept-map').document.scene;
  const count = concept.elements.length + concept.connectors.length;
  await expect(page.getByRole('listitem')).toHaveCount(count + 1);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(page.getByRole('listitem')).toContainText('Keep my original idea');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(count + 1);
  await saved(page);
  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(count + 1);
  const { result } = await backup(page);
  expect(result.document.scene.connectors).toHaveLength(3);
  expect(
    result.document.scene.elements.some(
      (e: { text?: string }) => e.text === 'Keep my original idea',
    ),
  ).toBe(true);
});
test('failed creation retains the preview and retries without duplicate boards', async ({
  page,
}) => {
  await library(page);
  await preview(page, 'mind-map');
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    Reflect.set(window, 'restoreTemplateStorage', () => {
      IDBObjectStore.prototype.put = original;
    });
    IDBObjectStore.prototype.put = function () {
      throw new DOMException('Storage quota fixture', 'QuotaExceededError');
    };
  });
  await page
    .getByRole('dialog', { name: 'Template library' })
    .getByRole('button', { name: 'Create new board', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText('Storage is full');
  await expect(page.getByRole('heading', { name: 'Mind map', exact: true })).toBeVisible();
  await page.evaluate(() => Reflect.get(window, 'restoreTemplateStorage')());
  await page
    .getByRole('dialog', { name: 'Template library' })
    .getByRole('button', { name: 'Create new board', exact: true })
    .dblclick();
  await expect(page.getByRole('application')).toBeVisible();
  await page.getByRole('button', { name: 'Back to documents' }).click();
  await expect(page.locator('.board-card')).toHaveCount(1);
});
test('gallery and detail are accessible, work offline after load, and fit narrow screens', async ({
  page,
}, info) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (
      !r.url().startsWith('http://127.0.0.1:4173') &&
      !r.url().startsWith('data:') &&
      !r.url().startsWith('blob:')
    )
      external.push(r.url());
  });
  await library(page);
  expect(
    (await new AxeBuilder({ page }).include('.template-gallery').analyze()).violations,
  ).toEqual([]);
  await page.context().setOffline(true);
  await page.getByRole('textbox', { name: 'Search templates' }).fill('venn');
  await page.keyboard.press('Tab');
  await preview(page, 'venn-two-set');
  expect(
    (await new AxeBuilder({ page }).include('.template-gallery').analyze()).violations,
  ).toEqual([]);
  await page
    .getByRole('dialog', { name: 'Template library' })
    .getByRole('button', { name: 'Create new board', exact: true })
    .click();
  await expect(page.getByRole('application')).toBeVisible();
  await saved(page);
  await page.context().setOffline(false);
  await page.getByRole('button', { name: 'Back to documents' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Explore templates', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Search templates' })).toBeVisible();
  const horizontal = await page.evaluate(() => {
    const d = document.querySelector('.template-gallery');
    return d ? d.scrollWidth > d.clientWidth : true;
  });
  expect(horizontal).toBe(false);
  expect(external).toEqual([]);
  await page.screenshot({ path: info.outputPath('template-library-mobile.png') });
});

test('template backup restores in another profile and exports real SVG and PNG artwork', async ({
  page,
  browser,
}) => {
  await library(page);
  await preview(page, 'scamper');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Create new board', exact: true })
    .click();
  await saved(page);
  const original = await backup(page);
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  try {
    const other = await context.newPage();
    await other.goto('http://127.0.0.1:4173');
    const picker = other.waitForEvent('filechooser');
    await other.getByRole('button', { name: 'Import board', exact: true }).click();
    await (await picker).setFiles(original.file);
    await expect(other.getByRole('application')).toBeVisible();
    await saved(other);
    const restored = await backup(other);
    expect(restored.result.document.id).not.toBe(original.result.document.id);
    expect(restored.result.document.scene.elements).toHaveLength(
      original.result.document.scene.elements.length,
    );
    expect(
      restored.result.document.scene.elements.map((e) =>
        'text' in e ? e.text : e.kind === 'frame' ? e.title : '',
      ),
    ).toEqual(
      original.result.document.scene.elements.map((e) =>
        'text' in e ? e.text : e.kind === 'frame' ? e.title : '',
      ),
    );
    expect(restored.result.document.scene.elements.filter((e) => e.parentFrameId)).toHaveLength(14);
    for (const format of ['SVG', 'PNG']) {
      await other.getByRole('button', { name: 'Export', exact: true }).click();
      await other.getByRole('button', { name: new RegExp('^' + format + ' ') }).click();
      const pending = other.waitForEvent('download');
      await other.getByRole('button', { name: 'Download', exact: true }).click();
      const path = await (await pending).path();
      if (!path) throw Error('Export unavailable');
      const bytes = await readFile(path);
      if (format === 'SVG') {
        expect(bytes.toString()).toContain('SCAMPER');
        expect(bytes.toString()).toContain('Substitute');
      } else expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
      await other.getByRole('button', { name: 'Close', exact: true }).click();
    }
  } finally {
    await context.close();
  }
});
test('insertion capacity failure preserves the current board and keeps recovery controls', async ({
  page,
}) => {
  const file = instantiateTemplate('blank');
  const sample = instantiateTemplate('org-chart').document.scene.elements[1];
  file.document.scene.elements = Array.from({ length: 2000 }, (_, i) => ({
    ...sample,
    id: crypto.randomUUID(),
    x: (i % 40) * 250,
    y: Math.floor(i / 40) * 150,
  }));
  const portable = await backupBlob(file);
  await page.goto('/');
  const picker = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import board', exact: true }).click();
  await (
    await picker
  ).setFiles({
    name: 'capacity.yubu.json',
    mimeType: 'application/json',
    buffer: Buffer.from(await portable.text()),
  });
  await expect(page.getByRole('listitem')).toHaveCount(2000);
  await page.getByRole('button', { name: 'Templates', exact: true }).click();
  await preview(page, 'concept-map');
  await page.getByRole('button', { name: 'Add to current board' }).click();
  await expect(page.getByRole('alert')).toContainText('2,000-element board limit');
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(2000);
  const result = await backup(page);
  expect(result.result.document.scene.elements).toHaveLength(2000);
  expect(result.result.document.scene.connectors).toHaveLength(0);
});
