import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { backupSchema } from '../src/features/export/portableBackup';
async function note(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Blank canvas A little/ }).click();
  await page.getByRole('button', { name: 'Sticky note', exact: true }).click();
  await page.getByRole('application').click({ position: { x: 220, y: 200 } });
  await expect(page.getByRole('textbox', { name: 'Sticky note text', exact: true })).toBeFocused();
}
const editor = (page: Page) => page.getByRole('textbox', { name: 'Sticky note text', exact: true });
const hit = (page: Page) => page.locator('.canvas-surface rect[data-element]').first();
async function saved(page: Page) {
  await expect(page.getByRole('status').filter({ hasText: 'Saved locally' })).toBeVisible();
}
async function backup(page: Page) {
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const path = await (await download).path();
  if (!path) throw Error('Missing backup');
  const file = backupSchema.parse(JSON.parse(await readFile(path, 'utf8')));
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  return file;
}
test('click and type directly in new or existing notes with multiline text, undo and durable saving', async ({
  page,
}) => {
  await note(page);
  await page.keyboard.type('Plan');
  await page.keyboard.press('Enter');
  await page.keyboard.type('next steps');
  await expect(editor(page)).toHaveValue('Plan\nnext steps');
  await page.keyboard.press('Escape');
  await expect(editor(page)).toHaveCount(0);
  await hit(page).click();
  await expect(editor(page)).toBeFocused();
  await editor(page).fill('Updated plan\nwith details');
  await page.getByRole('application').click({ position: { x: 20, y: 20 } });
  await expect(editor(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  expect((await backup(page)).document.scene.elements[0]).toMatchObject({
    kind: 'note',
    text: 'Plan\nnext steps',
  });
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await saved(page);
  await page.reload();
  await hit(page).click();
  await expect(editor(page)).toHaveValue('Updated plan\nwith details');
});
test('dragging a note moves it; inline editing follows its zoom and rotation without requiring the panel', async ({
  page,
}) => {
  await note(page);
  await page.keyboard.press('Escape');
  const before = (await backup(page)).document.scene.elements[0];
  const box = await hit(page).boundingBox();
  if (!box) throw Error('Missing note');
  await page.mouse.move(box.x + 30, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + 110, box.y + 80, { steps: 8 });
  await page.mouse.up();
  await expect(editor(page)).toHaveCount(0);
  const moved = (await backup(page)).document.scene.elements[0];
  expect(moved.x).toBeGreaterThan(before.x);
  await page.getByLabel('Rotation', { exact: true }).fill('30');
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.getByRole('button', { name: 'Hide properties', exact: true }).click();
  await hit(page).click();
  await expect(editor(page)).toBeFocused();
  await editor(page).fill('Edited on the canvas');
  await page.keyboard.press('Control+Enter');
  await expect(editor(page)).toHaveCount(0);
  const result = (await backup(page)).document.scene.elements[0];
  expect(result).toMatchObject({ kind: 'note', rotation: 30, text: 'Edited on the canvas' });
});
test('keyboard entry opens the note on the canvas and editor markup never enters visual exports', async ({
  page,
}) => {
  await note(page);
  await editor(page).fill('Keyboard edit');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Hide properties', exact: true }).click();
  await page.getByRole('application').focus();
  await page.keyboard.press('Enter');
  await expect(editor(page)).toBeFocused();
  await editor(page).fill('Final note');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.getByRole('button', { name: /^SVG / }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const path = await (await download).path();
  if (!path) throw Error('Missing SVG');
  const svg = await readFile(path, 'utf8');
  expect(svg).toContain('Final note');
  expect(svg).not.toContain('foreignObject');
  expect(svg).not.toContain('textarea');
});
