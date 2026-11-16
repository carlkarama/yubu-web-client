import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { newDocument } from '../src/features/documents/domain/document';
import { makeElement } from '../src/features/editor/sceneCommands';
import { backupSchema } from '../src/features/export/portableBackup';

async function blank(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  await expect(page.getByRole('application')).toBeVisible();
}
async function saved(page: Page) {
  await expect(page.getByRole('status').filter({ hasText: 'Saved locally' })).toBeVisible();
}
async function add(page: Page, shape: string) {
  await page.getByRole('button', { name: 'Shapes and symbols', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: shape, exact: true }).click();
}
async function backup(page: Page) {
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const path = await (await pending).path();
  if (!path) throw Error('Backup unavailable');
  const file = backupSchema.parse(JSON.parse(await readFile(path, 'utf8')));
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  return { file, path };
}
async function legacy(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('combobox', { name: 'Appearance' })).toBeVisible();
  const document = {
    ...newDocument(
      'Genuine legacy board',
      { elements: [makeElement('rectangle', 40, 80)], connectors: [] },
      1,
    ),
    revision: 1,
  };
  await page.evaluate(async (document) => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('yubu-documents-v1', 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result,
          tx = db.transaction(['documents', 'checkpoints'], 'readwrite');
        const record = { document, assets: [] };
        tx.objectStore('documents').put(record);
        tx.objectStore('checkpoints').put({ id: `${document.id}:1`, file: record });
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
  }, document);
  await page.goto(`/#board/${document.id}`);
  await expect(page.getByRole('application')).toBeVisible();
  return document;
}
test('system appearance, explicit persistence and cross-tab updates do not edit boards', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await blank(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('application')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  const before = (await backup(page)).file.document;
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('system');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect((await backup(page)).file.document).toEqual(before);
  const other = await page.context().newPage();
  await other.goto('/');
  await other.getByRole('combobox', { name: 'Appearance' }).selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await other.close();
});
test('blocked preference storage falls back to a usable session choice', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Fixture denied', 'SecurityError');
      },
    }),
  );
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByText('This session', { exact: true })).toBeVisible();
});
test('dark library editor template and shape dialogs have accessible contrast and narrow layout', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
  const axe = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect((await axe()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Explore templates', exact: true }).click();
  expect((await axe()).violations).toEqual([]);
  await page.locator('[data-template="org-chart"]').click();
  expect((await axe()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  expect((await axe()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Shapes and symbols', exact: true }).click();
  expect((await axe()).violations).toEqual([]);
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: 'Back to documents' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('combobox', { name: 'Appearance' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('native symbols are editable connectable undoable durable and portable', async ({
  page,
  browser,
}) => {
  await blank(page);
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
  for (const shape of [
    'Person',
    'AI chip',
    'Bank',
    'Umbrella',
    'Dollar sign',
    'Dollar coin',
    'Government building',
    'Line',
    'Bracket',
    'Dashed rectangle',
    'Colored bar',
  ])
    await add(page, shape);
  await expect(page.getByRole('listitem')).toHaveCount(11);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(10);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await saved(page);
  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(11);
  await page.getByText('Connect with keyboard', { exact: true }).click();
  const before = await backup(page);
  const person = before.file.document.scene.elements.find(
    (e) => e.kind === 'shape' && e.shape === 'person',
  );
  const chip = before.file.document.scene.elements.find(
    (e) => e.kind === 'shape' && e.shape === 'ai-chip',
  );
  if (!person || !chip) throw Error('Native glyph missing');
  await page.getByLabel('Connector source').selectOption(person.id);
  await page.getByLabel('Connector destination').selectOption(chip.id);
  await page.getByRole('button', { name: 'Connect elements', exact: true }).click();
  await saved(page);
  const next = await backup(page);
  expect(next.file.schemaVersion).toBe(2);
  expect(next.file.document.scene.connectors).toHaveLength(1);
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  try {
    const other = await context.newPage();
    await other.goto('http://127.0.0.1:4173');
    const picker = other.waitForEvent('filechooser');
    await other.getByRole('button', { name: 'Import board', exact: true }).click();
    await (await picker).setFiles(next.path);
    await expect(other.getByRole('listitem')).toHaveCount(12);
    const imported = await backup(other);
    expect(
      imported.file.document.scene.elements
        .filter((e) => e.kind === 'shape')
        .map((e) => (e.kind === 'shape' ? e.shape : '')),
    ).toEqual(next.file.document.scene.elements.map((e) => (e.kind === 'shape' ? e.shape : '')));
  } finally {
    await context.close();
  }
  await page.getByLabel('Element type', { exact: true }).selectOption('ai-chip');
  await page.getByRole('button', { name: 'Add element', exact: true }).click();
  await page.getByLabel('Element width', { exact: true }).fill('65');
  await page.getByLabel('Element width', { exact: true }).blur();
  await expect(page.locator('.canvas-surface text tspan').filter({ hasText: /^AI$/ })).toHaveCount(
    2,
  );
  await page.getByLabel('Element type', { exact: true }).selectOption('person');
  await page.getByRole('button', { name: 'Add element', exact: true }).click();
  await page.getByRole('textbox', { name: 'Element text', exact: true }).fill('Worker');
  await page.getByRole('textbox', { name: 'Element text', exact: true }).blur();
  await page.getByLabel('Element width', { exact: true }).fill('160');
  const edited = await backup(page);
  expect(
    edited.file.document.scene.elements.some(
      (e) => e.kind === 'shape' && e.shape === 'person' && e.text === 'Worker' && e.width === 160,
    ),
  ).toBe(true);
});
test('first native-shape save retains exact legacy data and offers original-format download', async ({
  page,
}) => {
  const original = await legacy(page);
  await add(page, 'Person');
  await saved(page);
  await page.getByRole('button', { name: 'Keyboard help' }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download original-format backup' }).click();
  const path = await (await pending).path();
  if (!path) throw Error('Original unavailable');
  const raw = JSON.parse(await readFile(path, 'utf8'));
  expect(raw.schemaVersion).toBe(1);
  expect(raw.document).toEqual(original);
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(2);
});
test('quota failure during migration leaves the original intact and draft exportable', async ({
  page,
}) => {
  const original = await legacy(page);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    Reflect.set(window, 'restoreMigrationWrites', () => {
      IDBObjectStore.prototype.put = put;
    });
    IDBObjectStore.prototype.put = function (value, key) {
      if (
        value &&
        typeof value === 'object' &&
        'id' in value &&
        String(value.id).endsWith(':legacy-v1')
      )
        throw new DOMException('Fixture quota', 'QuotaExceededError');
      return key === undefined ? put.call(this, value) : put.call(this, value, key);
    };
  });
  await add(page, 'AI chip');
  await expect(page.getByRole('alert')).toContainText('Storage is full');
  const draft = await backup(page);
  expect(draft.file.document.scene.elements).toHaveLength(2);
  expect(draft.file.document.schemaVersion).toBe(2);
  const stored = await page.evaluate(
    async (id) =>
      new Promise<unknown>((resolve) => {
        const open = indexedDB.open('yubu-documents-v1', 1);
        open.onsuccess = () => {
          const db = open.result;
          const r = db.transaction('documents').objectStore('documents').get(id);
          r.onsuccess = () => {
            db.close();
            resolve(r.result.document);
          };
        };
      }),
    original.id,
  );
  expect(stored).toEqual(original);
  await page.evaluate(() => Reflect.get(window, 'restoreMigrationWrites')());
  await page.getByRole('button', { name: 'Retry save' }).click();
  await saved(page);
});
test('visual exports honor transparent light and dark backgrounds without changing JSON', async ({
  page,
}) => {
  await blank(page);
  await add(page, 'AI chip');
  const before = (await backup(page)).file.document;
  for (const background of ['transparent', 'light', 'dark']) {
    await page.getByRole('button', { name: 'Export', exact: true }).click();
    await page.getByRole('button', { name: /^SVG / }).click();
    await page.getByLabel('Export background').selectOption(background);
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download', exact: true }).click();
    const path = await (await pending).path();
    if (!path) throw Error('SVG unavailable');
    const svg = await readFile(path, 'utf8');
    expect(svg).toContain('AI');
    if (background === 'dark') {
      expect(svg).toContain('#000000');
      expect(svg).toContain('#f2f2f2');
    } else if (background === 'light') expect(svg).toContain('#ffffff');
    else expect(svg).not.toContain('#000000');
    await page.getByRole('button', { name: 'Close', exact: true }).click();
  }
  for (const background of ['transparent', 'light', 'dark']) {
    await page.getByRole('button', { name: 'Export', exact: true }).click();
    await page.getByRole('button', { name: /^PNG / }).click();
    await page.getByLabel('Export background').selectOption(background);
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download', exact: true }).click();
    const path = await (await pending).path();
    if (!path) throw Error('PNG unavailable');
    const base64 = (await readFile(path)).toString('base64');
    const pixel = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw Error('Canvas unavailable');
      ctx.drawImage(image, 0, 0);
      return [...ctx.getImageData(0, 0, 1, 1).data];
    }, base64);
    if (background === 'dark') expect(pixel).toEqual([0, 0, 0, 255]);
    else if (background === 'light') expect(pixel).toEqual([255, 255, 255, 255]);
    else expect(pixel[3]).toBe(0);
    await page.getByRole('button', { name: 'Close', exact: true }).click();
  }
  await saved(page);
  expect((await backup(page)).file.document.scene).toEqual(before.scene);
});

test('general-purpose symbols render distinct outline artwork in Noir and retain edited colors in SVG', async ({
  page,
}) => {
  await blank(page);
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('dark');
  for (const name of ['Bank', 'Umbrella', 'Dollar sign', 'Dollar coin', 'Government building'])
    await add(page, name);
  const icons = page.locator('.canvas-surface svg[viewBox="0 0 100 100"]');
  await expect(icons).toHaveCount(5);
  for (const icon of await icons.all()) await expect(icon).toHaveAttribute('stroke', '#c4c4c4');
  const paths = await icons.evaluateAll((nodes) =>
    nodes.map((node) =>
      [...node.querySelectorAll('path')].map((path) => path.getAttribute('d')).join(' '),
    ),
  );
  expect(new Set(paths).size).toBe(4); // Dollar sign and coin intentionally share the dollar stroke.
  await expect(icons.nth(3).locator('circle')).toHaveCount(1);
  await page.getByLabel('Element width', { exact: true }).fill('180');
  await page.getByRole('textbox', { name: 'Element text', exact: true }).fill('Public services');
  await page.getByLabel('Border color', { exact: true }).fill('#ffbb55');
  await page.getByLabel('Border color', { exact: true }).blur();
  await expect(icons.last()).toHaveAttribute('stroke', '#ffbb55');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: /^SVG / }).click();
  await page.getByLabel('Export background').selectOption('dark');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const path = await (await pending).path();
  if (!path) throw Error('SVG unavailable');
  const svg = await readFile(path, 'utf8');
  for (const artwork of paths) expect(svg).toContain(artwork);
  expect(svg).toContain('#ffbb55');
  expect(svg).toContain('Public services');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  const data = (await backup(page)).file;
  expect(data.document.scene.elements.at(-1)).toMatchObject({
    kind: 'shape',
    shape: 'government-building',
    width: 180,
    text: 'Public services',
    style: { stroke: '#ffbb55' },
  });
});
