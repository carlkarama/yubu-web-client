import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { newDocument, type BoardElement } from '../src/features/documents/domain/document';
import { makeElement, makeStroke, makeConnector } from '../src/features/editor/sceneCommands';
import { backupSchema } from '../src/features/export/portableBackup';
function semanticBackup(file: ReturnType<typeof backupSchema.parse>) {
  const elements = new Map(file.document.scene.elements.map((e, i) => [e.id, i]));
  const assets = new Map(file.assets.map((a, i) => [a.id, i]));
  return {
    name: file.document.name,
    elements: file.document.scene.elements.map((e, i) => ({
      ...e,
      id: i,
      parentFrameId: e.parentFrameId ? elements.get(e.parentFrameId) : null,
      ...(e.kind === 'image' ? { assetId: assets.get(e.assetId) } : {}),
    })),
    connectors: file.document.scene.connectors.map((c, i) => ({
      ...c,
      id: i,
      sourceId: elements.get(c.sourceId),
      targetId: elements.get(c.targetId),
    })),
    assets: file.assets.map((a, i) => ({ ...a, id: i })),
  };
}
async function blank(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  await expect(page.getByRole('application')).toBeVisible();
}
async function saved(page: Page) {
  await expect(page.getByRole('status').filter({ hasText: 'Saved locally' })).toBeVisible();
}
async function add(page: Page, type: string, text: string) {
  await page.getByLabel('Element type', { exact: true }).selectOption(type);
  await page.getByRole('button', { name: 'Add element', exact: true }).click();
  await page.getByRole('textbox', { name: 'Element text', exact: true }).fill(text);
  await page.getByRole('textbox', { name: 'Element text', exact: true }).blur();
}
async function backup(page: Page) {
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe(
    `${await page.getByLabel('Board name', { exact: true }).inputValue()}.ybx`,
  );
  const path = await download.path();
  if (!path) throw Error('No backup');
  const raw: unknown = JSON.parse(await readFile(path, 'utf8'));
  const content = backupSchema.parse(raw);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  return { path, content };
}
test('personal board lifecycle, independent documents and editable templates', async ({ page }) => {
  await blank(page);
  await add(page, 'note', 'First board idea');
  const name = page.getByRole('textbox', { name: 'Board name', exact: true });
  await name.fill('My first idea');
  await name.blur();
  await saved(page);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'First board idea' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to documents' }).click();
  await expect(page.getByRole('button', { name: 'Open My first idea' })).toBeVisible();
  await page.getByRole('button', { name: /Map a process Turn/ }).click();
  await expect(page.getByRole('textbox', { name: 'Board name' })).toHaveValue('A clearer process');
  await expect(page.getByRole('listitem')).toHaveCount(6);
  await page.getByRole('button', { name: 'Back to documents' }).click();
  await page.getByLabel('Search boards').fill('FIRST');
  await expect(page.getByRole('button', { name: 'Open My first idea' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open A clearer process' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear search' }).click();
  await page.getByLabel('Actions for My first idea', { exact: true }).click();
  await page.getByRole('button', { name: 'Duplicate', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Open My first idea copy' })).toBeVisible();
  await page.getByLabel('Actions for My first idea', { exact: true }).click();
  await page.getByRole('button', { name: 'Move to Trash' }).click();
  await page.getByRole('button', { name: 'Trash', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Open My first idea' })).toBeDisabled();
  await page.getByLabel('Actions for My first idea', { exact: true }).click();
  await page.getByRole('button', { name: 'Restore', exact: true }).click();
  await page.getByRole('button', { name: /All boards/ }).click();
  await expect(page.getByRole('button', { name: 'Open My first idea', exact: true })).toBeVisible();
});
test('mixed canvas keyboard operations, grouping and persistent undo', async ({ page }) => {
  await blank(page);
  await add(page, 'rectangle', 'Start here');
  await page.getByLabel('Element x', { exact: true }).fill('-100');
  await page.getByLabel('Element y', { exact: true }).fill('80');
  await add(page, 'note', 'An idea worth keeping');
  await page.getByLabel('Element x', { exact: true }).fill('240');
  await page.getByText('Connect with keyboard', { exact: true }).click();
  await page.getByLabel('Connector source').selectOption({ label: 'Start here' });
  await page.getByLabel('Connector destination').selectOption({ label: 'An idea worth keeping' });
  await page.getByRole('button', { name: 'Connect elements', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: 'Select all', exact: true }).click();
  await page.getByRole('button', { name: 'Group selection', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(4);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(4);
  await page.getByRole('listitem').filter({ hasText: 'Group' }).click();
  await page.getByRole('application').focus();
  await page.keyboard.press('ArrowRight');
  await page.getByRole('button', { name: 'Ungroup selection' }).click();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await page.getByRole('listitem').filter({ hasText: 'An idea worth keeping' }).click();
  await page.getByRole('application').focus();
  await page.keyboard.press('Delete');
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await saved(page);
  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(3);
});
test('pointer drawing, gesture cancellation and actual SVG/PNG downloads', async ({ page }) => {
  await blank(page);
  const box = await page.getByRole('application').boundingBox();
  if (!box) throw Error();
  await page.getByRole('button', { name: 'Rectangle', exact: true }).click();
  await page.mouse.move(box.x + 200, box.y + 180);
  await page.mouse.down();
  await page.mouse.move(box.x + 380, box.y + 280, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Pen', exact: true }).click();
  await page.mouse.move(box.x + 300, box.y + 360);
  await page.mouse.down();
  await page.mouse.move(box.x + 440, box.y + 420, { steps: 20 });
  await page.mouse.up();
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await page.getByRole('button', { name: 'Rectangle', exact: true }).click();
  await page.mouse.move(box.x + 50, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + 100);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: /^SVG / }).click();
  let pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  let download = await pending;
  let path = await download.path();
  if (!path) throw Error();
  expect(await readFile(path, 'utf8')).toContain('<svg');
  await page.getByRole('button', { name: /^PNG / }).click();
  pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  download = await pending;
  path = await download.path();
  if (!path) throw Error();
  const png = await readFile(path);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  const painted = await page.evaluate(async (base64) => {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('PNG decoding failed'));
      image.src = `data:image/png;base64,${base64}`;
    });
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    if (!context) return 0;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) painted++;
    return painted;
  }, png.toString('base64'));
  expect(painted).toBeGreaterThan(100);
});
test('editable backup survives a separate browser profile and rejects future files atomically', async ({
  page,
  browser,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Plan something great From/ }).click();
  await saved(page);
  const data = await backup(page);
  expect(data.content.document.scene.elements).toHaveLength(7);
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const other = await context.newPage();
  await other.goto('http://127.0.0.1:4173');
  let chooser = other.waitForEvent('filechooser');
  await other.getByRole('button', { name: 'Import board', exact: true }).click();
  await (await chooser).setFiles(data.path);
  await expect(other.getByRole('listitem')).toHaveCount(9);
  await saved(other);
  const restored = await backup(other);
  expect(restored.content.document.id).not.toBe(data.content.document.id);
  expect(semanticBackup(restored.content)).toEqual(semanticBackup(data.content));
  expect(restored.content.document.scene.elements.map((e: { text?: string }) => e.text)).toEqual(
    data.content.document.scene.elements.map((e: { text?: string }) => e.text),
  );
  await other.getByRole('button', { name: 'Back to documents' }).click();
  await expect(other.locator('.board-card')).toHaveCount(1);
  const before = await other.locator('.board-card').count();
  chooser = other.waitForEvent('filechooser');
  await other.getByRole('button', { name: 'Import board', exact: true }).click();
  await (
    await chooser
  ).setFiles({
    name: 'future.yubu.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...data.content, schemaVersion: 999 })),
  });
  await expect(other.getByRole('alert')).toContainText('different version');
  await expect(other.locator('.board-card')).toHaveCount(before);
  await context.close();
});
test('raster images remain self-contained after reload and backup import', async ({
  page,
  browser,
}) => {
  await blank(page);
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==',
    'base64',
  );
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Add image', exact: true }).click();
  await (await chooser).setFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('listitem').filter({ hasText: 'pixel.png' })).toBeVisible();
  await saved(page);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'pixel.png' })).toBeVisible();
  const data = await backup(page);
  expect(data.content.assets).toHaveLength(1);
  expect(data.content.assets[0].dataBase64).toBe(png.toString('base64'));
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const other = await context.newPage();
  await other.goto('http://127.0.0.1:4173');
  const picker = other.waitForEvent('filechooser');
  await other.getByRole('button', { name: 'Import board', exact: true }).click();
  await (await picker).setFiles(data.path);
  await expect(other.getByRole('listitem').filter({ hasText: 'pixel.png' })).toBeVisible();
  await context.close();
});
test('real IndexedDB denies stale tab writes and preserves an unsaved backup', async ({
  page,
  context,
}) => {
  await blank(page);
  await add(page, 'note', 'Original');
  await saved(page);
  const url = page.url();
  const second = await context.newPage();
  await second.addInitScript(() => {
    Object.defineProperty(window, 'BroadcastChannel', { value: undefined });
  });
  await second.goto(url);
  await expect(second.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('textbox', { name: 'Element text', exact: true }).fill('First writer');
  await page.getByRole('textbox', { name: 'Element text', exact: true }).blur();
  await saved(page);
  await second.getByRole('listitem').filter({ hasText: 'Original' }).click();
  await second.getByRole('textbox', { name: 'Element text', exact: true }).fill('Stale tab idea');
  await second.getByRole('textbox', { name: 'Element text', exact: true }).blur();
  await expect(second.getByRole('alert')).toContainText('Another tab saved a newer version');
  await expect(second.getByRole('textbox', { name: 'Element text', exact: true })).toBeDisabled();
  const data = await backup(second);
  expect(data.content.document.scene.elements[0].text).toBe('Stale tab idea');
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'First writer' })).toBeVisible();
  await second.close();
});
test('quota failure keeps edits, offers backup and retries without data loss', async ({ page }) => {
  await blank(page);
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    Object.defineProperty(window, 'restoreStorage', {
      value: () => {
        IDBObjectStore.prototype.put = original;
      },
    });
    IDBObjectStore.prototype.put = function () {
      throw new DOMException('Test storage quota', 'QuotaExceededError');
    };
  });
  await add(page, 'note', 'Please keep this idea');
  await expect(page.getByRole('alert')).toContainText('Storage is full');
  await expect(page.getByRole('status').filter({ hasText: 'Changes not saved' })).toBeVisible();
  const data = await backup(page);
  expect(data.content.document.scene.elements[0].text).toBe('Please keep this idea');
  await page.evaluate(() => {
    Reflect.get(window, 'restoreStorage')();
  });
  await page.getByRole('button', { name: 'Retry save' }).click();
  await saved(page);
  await page.reload();
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Please keep this idea' }),
  ).toBeVisible();
});
test('home and editor expose accessible controls, safe narrow layout and no external content requests', async ({
  page,
  browser,
  browserName,
}) => {
  await test.info().attach('browser-environment', {
    body: JSON.stringify({ engine: browserName, version: browser.version() }),
    contentType: 'application/json',
  });
  await page.addInitScript(() => {
    const violations: string[] = [];
    Object.defineProperty(window, 'yubuPolicyViolations', { value: violations });
    document.addEventListener('securitypolicyviolation', (event) => {
      if (event.effectiveDirective.startsWith('script-src'))
        violations.push(`${event.effectiveDirective}: ${event.blockedURI}`);
    });
  });
  const external: string[] = [];
  page.on('request', (r) => {
    if (
      !r.url().startsWith('http://127.0.0.1:4173') &&
      !r.url().startsWith('data:') &&
      !r.url().startsWith('blob:')
    )
      external.push(r.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Make space for your next idea.' })).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, 'yubuPolicyViolations'))).toEqual([]);
  let audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(audit.violations).toEqual([]);
  await page.screenshot({ path: 'test-results/yubu-library.png', fullPage: true });
  await page.evaluate(() => {
    const events: unknown = Reflect.get(window, 'yubuPolicyViolations');
    if (Array.isArray(events)) events.length = 0;
  });
  await page.getByRole('button', { name: /Plan something great From/ }).click();
  await expect(page.getByRole('application')).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, 'yubuPolicyViolations'))).toEqual([]);
  audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(audit.violations).toEqual([]);
  await page.screenshot({ path: 'test-results/yubu-editor.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByText('For the full editor, use a wider window', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(external).toEqual([]);
});

test('a damaged record is visible and recovers from an intact checkpoint', async ({ page }) => {
  await blank(page);
  await add(page, 'note', 'Recover this');
  await saved(page);
  const id = page.url().split('#board/')[1];
  await page.evaluate(async (id) => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('yubu-documents-v1', 1);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction('documents', 'readwrite');
        const store = tx.objectStore('documents');
        const get = store.get(id);
        get.onsuccess = () => {
          const record = get.result;
          record.document.schemaVersion = 999;
          store.put(record);
        };
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onabort = () => reject(tx.error);
      };
    });
  }, id);
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('different version');
  await page.getByRole('button', { name: 'Recover a copy', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Let’s get your ideas back.' })).toBeVisible();
  await page.getByRole('button', { name: 'Recover a copy', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Recover this' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Board name' })).toHaveValue(/recovered/);
});
test('storage unavailable requires an explicit temporary session and never claims saved', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {
      get: () => {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Work without saving', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('memory only');
  await page.getByRole('button', { name: 'Open temporary session' }).click();
  await add(page, 'note', 'Temporary idea');
  await expect(
    page.getByRole('status').filter({ hasText: 'Temporary — export to keep changes' }),
  ).toBeVisible();
  const data = await backup(page);
  expect(data.content.document.scene.elements[0].text).toBe('Temporary idea');
});
test('editing after loading works offline and keeps content on device', async ({
  page,
  context,
}) => {
  await blank(page);
  await context.setOffline(true);
  await add(page, 'note', 'Offline idea');
  await saved(page);
  const data = await backup(page);
  expect(data.content.document.scene.elements[0].text).toBe('Offline idea');
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'Offline idea' })).toBeVisible();
});

test('keyboard-only pen creates one undoable stroke', async ({ page }) => {
  await blank(page);
  await page.getByRole('button', { name: 'Pen', exact: true }).click();
  await page.getByRole('application').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(0);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await saved(page);
});

test('local diagnostics contain no document names, text or image content', async ({ page }) => {
  await blank(page);
  await add(page, 'note', 'Private wording that must never reach diagnostics');
  await saved(page);
  await page.getByRole('button', { name: 'Keyboard help', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download local diagnostics' }).click();
  const path = await (await pending).path();
  if (!path) throw Error();
  const text = await readFile(path, 'utf8');
  expect(text).not.toContain('Private wording');
  expect(text).not.toContain('Untitled board');
  const data: unknown = JSON.parse(text);
  expect(data).toMatchObject({ appVersion: '0.1.0' });
});

test('engine qualification retains diagrams, notes, drawings and images on one canvas', async ({
  page,
}) => {
  await page.goto('/');
  const dataBase64 = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const context = c.getContext('2d');
    if (!context) throw Error();
    context.fillStyle = '#90b8a0';
    context.fillRect(0, 0, 16, 16);
    return c.toDataURL('image/png').split(',')[1];
  });
  const shapes = Array.from({ length: 20 }, (_, i) =>
    makeElement(
      i % 3 === 0 ? 'diamond' : i % 3 === 1 ? 'ellipse' : 'rectangle',
      100 + (i % 5) * 240,
      100 + Math.floor(i / 5) * 180,
    ),
  );
  const notes = Array.from({ length: 20 }, (_, i) =>
    makeElement('note', 100 + (i % 5) * 240, 950 + Math.floor(i / 5) * 200),
  );
  const strokes = Array.from({ length: 10 }, (_, i) =>
    makeStroke([
      { x: 140 + i * 100, y: 1800 },
      { x: 160 + i * 100, y: 1850 },
      { x: 190 + i * 100, y: 1820 },
    ]),
  );
  const assets = Array.from({ length: 2 }, () => ({
    id: crypto.randomUUID(),
    mime: 'image/png',
    byteLength: Buffer.from(dataBase64, 'base64').length,
    pixelWidth: 16,
    pixelHeight: 16,
    dataBase64,
  }));
  const images: BoardElement[] = assets.map((a, i) => ({
    id: crypto.randomUUID(),
    kind: 'image',
    x: 400 + i * 250,
    y: 1920,
    width: 180,
    height: 180,
    rotation: 0,
    zIndex: 1000 + i,
    parentFrameId: null,
    assetId: a.id,
    altText: `Qualification image ${i + 1}`,
  }));
  const scene = {
    elements: [...shapes, ...notes, ...strokes, ...images],
    connectors: Array.from({ length: 10 }, (_, i) => makeConnector(shapes[i].id, shapes[i + 1].id)),
  };
  const source = {
    format: 'yubu',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    document: newDocument('Mixed engine qualification', scene),
    assets,
  };
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import board', exact: true }).click();
  await (
    await chooser
  ).setFiles({
    name: 'qualification.yubu.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(source)),
  });
  await expect(page.getByRole('listitem')).toHaveCount(62);
  await page.getByRole('button', { name: 'Fit board', exact: true }).click();
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click();
  await page.getByRole('button', { name: 'Select all', exact: true }).click();
  await page.getByRole('button', { name: 'Group selection', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(63);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByRole('listitem')).toHaveCount(62);
  await saved(page);
  const exported = await backup(page);
  expect(semanticBackup(exported.content)).toEqual(semanticBackup(backupSchema.parse(source)));
  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(62);
});

test('toolbar duplicates notes and whole groups with properties hidden, preserving history and saving', async ({
  page,
}) => {
  await blank(page);
  const duplicate = page.getByRole('button', { name: 'Duplicate elements', exact: true });
  await expect(duplicate).toBeDisabled();
  await add(page, 'note', 'Keep this idea');
  await page.getByRole('button', { name: 'Hide properties', exact: true }).click();
  await duplicate.click();
  const first = (await backup(page)).content.document.scene;
  expect(first.elements).toHaveLength(2);
  const [original, copy] = first.elements;
  expect(copy).toMatchObject({
    kind: 'note',
    text: 'Keep this idea',
    x: original.x + 32,
    y: original.y + 32,
  });
  expect(copy.id).not.toBe(original.id);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  expect((await backup(page)).content.document.scene.elements).toHaveLength(1);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await page.getByRole('button', { name: 'Show properties', exact: true }).click();
  await page.getByRole('button', { name: 'Select all', exact: true }).click();
  await page.getByRole('button', { name: 'Group selection', exact: true }).click();
  await page.getByRole('listitem').filter({ hasText: 'Group' }).click();
  await page.getByRole('button', { name: 'Hide properties', exact: true }).click();
  await duplicate.click();
  const grouped = (await backup(page)).content.document.scene;
  expect(grouped.elements).toHaveLength(6);
  const frames = grouped.elements.filter((e) => e.kind === 'frame');
  expect(frames).toHaveLength(2);
  for (const frame of frames)
    expect(grouped.elements.filter((e) => e.parentFrameId === frame.id)).toHaveLength(2);
  expect(new Set(grouped.elements.map((e) => e.id)).size).toBe(6);
  await saved(page);
  await page.reload();
  expect((await backup(page)).content.document.scene).toEqual(grouped);
  await page.getByRole('application').focus();
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Control+d');
  expect((await backup(page)).content.document.scene.elements).toHaveLength(12);
});
