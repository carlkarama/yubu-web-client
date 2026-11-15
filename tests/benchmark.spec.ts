import { readFileSync } from 'node:fs';
import { parseCloudCatalog } from '../src/features/cloud-icons/cloudCatalog';
import { test, expect } from '@playwright/test';
import { newDocument } from '../src/features/documents/domain/document';
import { makeElement, makeConnector } from '../src/features/editor/sceneCommands';

test.use({ trace: 'off' });

for (const cloud of [false, true])
  test(
    cloud
      ? 'large scene with 250 cloud icons opens saves and pans within the recorded budget'
      : 'large mixed scene opens, saves and pans within the recorded budget',
    async ({ page, browserName }, testInfo) => {
      test.skip(
        browserName !== 'chromium',
        'Reference performance benchmark runs on Chromium only.',
      );
      test.setTimeout(60000);
      const shapes = Array.from({ length: 900 }, (_, i) => {
        const el = makeElement('rectangle', (i % 30) * 230, Math.floor(i / 30) * 150);
        if ('text' in el) el.text = `Step ${i + 1}`;
        return el;
      });
      const assets = [];
      if (cloud) {
        const icon = parseCloudCatalog(
          JSON.parse(
            readFileSync(
              new URL('../src/features/cloud-icons/awsIcons.json', import.meta.url),
              'utf8',
            ),
          ),
        ).find((i) => i.name === 'Amazon EC2');
        if (!icon) throw Error('EC2 benchmark fixture missing');
        const assetId = crypto.randomUUID();
        assets.push({
          id: assetId,
          mime: 'image/png',
          byteLength: icon.byteLength,
          pixelWidth: icon.pixelWidth,
          pixelHeight: icon.pixelHeight,
          dataBase64: icon.image.split(',')[1],
        });
        for (let i = 0; i < 250; i++) {
          const { id, x, y, rotation, zIndex, parentFrameId } = shapes[i];
          shapes[i] = {
            id,
            kind: 'image',
            x,
            y,
            width: 64,
            height: 64,
            rotation,
            zIndex,
            parentFrameId,
            assetId,
            altText: 'AWS: Amazon EC2',
          };
        }
      }
      const strokes = Array.from({ length: 100 }, (_, i) => ({
        ...makeElement('stroke', (i % 10) * 230, 4700 + Math.floor(i / 10) * 120),
        kind: 'stroke' as const,
        points: Array.from({ length: 200 }, (_, n): [number, number, number] => [
          n / 2,
          Math.sin(n / 20) * 25 + 30,
          0.5,
        ]),
        style: {
          fill: '#ffffff',
          stroke: '#5265ba',
          textColor: '#26324b',
          strokeWidth: 3,
          fontSize: 16,
          opacity: 1,
        },
      }));
      const connectors = Array.from({ length: 1000 }, (_, i) =>
        makeConnector(shapes[i % 900].id, shapes[((i % 900) + 1 + Math.floor(i / 900)) % 900].id),
      );
      const document = newDocument('Large mixed benchmark', {
        elements: [...shapes, ...strokes],
        connectors,
      });
      const payload = Buffer.from(
        JSON.stringify({
          format: 'yubu',
          schemaVersion: 2,
          exportedAt: new Date().toISOString(),
          document,
          assets,
        }),
      );
      await page.goto('/');
      const choose = page.waitForEvent('filechooser');
      await page.getByRole('button', { name: 'Import board', exact: true }).click();
      await (
        await choose
      ).setFiles({ name: 'benchmark.yubu.json', mimeType: 'application/json', buffer: payload });
      await expect(page.getByRole('listitem')).toHaveCount(2000);
      await page.getByRole('button', { name: 'Back to documents' }).click();
      await expect(page.getByRole('button', { name: 'Open Large mixed benchmark' })).toBeVisible();
      const loads: number[] = [];
      for (let i = 0; i < 5; i++) {
        const duration = await page.evaluate(
          () =>
            new Promise<number>((resolve, reject) => {
              const button = document.querySelector<HTMLButtonElement>(
                '[aria-label="Open Large mixed benchmark"]',
              );
              if (!button) {
                reject(new Error('Benchmark board missing'));
                return;
              }
              const start = performance.now();
              const timeout = setTimeout(() => {
                observer.disconnect();
                reject(new Error('Board load timed out'));
              }, 10000);
              const observer = new MutationObserver(() => {
                if (document.querySelectorAll('.canvas-surface [data-element]').length === 2000) {
                  observer.disconnect();
                  clearTimeout(timeout);
                  requestAnimationFrame(() => resolve(performance.now() - start));
                }
              });
              observer.observe(document.getElementById('root') ?? document.body, {
                childList: true,
                subtree: true,
              });
              button.click();
            }),
        );
        loads.push(duration);
        if (i < 4) {
          await page.getByRole('button', { name: 'Back to documents' }).click();
          await expect(
            page.getByRole('button', { name: 'Open Large mixed benchmark' }),
          ).toBeVisible();
        }
      }
      const saveTimes: number[] = [];
      for (let i = 0; i < 5; i++) {
        const title = page.getByRole('textbox', { name: 'Board name', exact: true });
        await title.fill(`Large mixed benchmark ${i}`);
        const duration = await page.evaluate(
          () =>
            new Promise<number>((resolve, reject) => {
              const title = document.querySelector<HTMLInputElement>('.board-title');
              const status = document.querySelector('.save-status');
              if (!title || !status) {
                reject(new Error('Save controls missing'));
                return;
              }
              let pending = false;
              const start = performance.now();
              const timeout = setTimeout(() => {
                observer.disconnect();
                reject(new Error('Save timed out'));
              }, 10000);
              const observer = new MutationObserver(() => {
                if (
                  status.textContent?.includes('Unsaved') ||
                  status.textContent?.includes('Saving')
                )
                  pending = true;
                if (pending && status.textContent?.includes('Saved locally')) {
                  observer.disconnect();
                  clearTimeout(timeout);
                  resolve(performance.now() - start);
                }
              });
              observer.observe(status, { childList: true, subtree: true, characterData: true });
              title.blur();
            }),
        );
        saveTimes.push(duration);
      }
      await page.getByRole('button', { name: 'Pan', exact: true }).click();
      const box = await page.getByRole('application').boundingBox();
      if (!box) throw Error();
      await page.mouse.move(box.x + 200, box.y + 200);
      await page.mouse.down();
      const sampleFrames = async (origin: { x: number; y: number }, distance: number) =>
        page.evaluate(
          async ({ origin, distance }) => {
            const canvas = document.querySelector<SVGSVGElement>('svg[role="application"]');
            if (!canvas) throw Error();
            const timings: number[] = [];
            let previous = performance.now();
            const start = previous;
            return await new Promise<number[]>((resolve) => {
              const step = (now: number) => {
                timings.push(now - previous);
                previous = now;
                canvas.dispatchEvent(
                  new PointerEvent('pointermove', {
                    bubbles: true,
                    pointerId: 1,
                    clientX: origin.x + Math.sin((now - start) / 500) * distance,
                    clientY: origin.y + Math.cos((now - start) / 500) * distance * 0.5,
                    buttons: 1,
                  }),
                );
                if (now - start < 15000) requestAnimationFrame(step);
                else resolve(timings.slice(5));
              };
              requestAnimationFrame(step);
            });
          },
          { origin, distance },
        );
      const panFrames = await sampleFrames({ x: box.x + 200, y: box.y + 200 }, 180);
      await page.mouse.up();
      await page.getByRole('button', { name: 'Select', exact: true }).click();
      await page.getByRole('button', { name: 'Fit board', exact: true }).click();
      const element = await page
        .locator('.canvas-surface rect[data-element]')
        .first()
        .boundingBox();
      if (!element) throw Error();
      const origin = { x: element.x + element.width / 2, y: element.y + element.height / 2 };
      await page.mouse.move(origin.x, origin.y);
      await page.mouse.down();
      const dragFrames = await sampleFrames(origin, 40);
      await page.mouse.up();
      const frames = [...panFrames, ...dragFrames];
      const sorted = [...frames].sort((a, b) => a - b);
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      const sortedSaves = [...saveTimes].sort((a, b) => a - b);
      const metrics = {
        browser: await page.context().browser()?.version(),
        userAgent: await page.evaluate(() => navigator.userAgent),
        elements: 1000,
        cloudIconInstances: cloud ? 250 : 0,
        connectors: 1000,
        strokePoints: 20000,
        loadMs: loads,
        saveMs: saveTimes,
        panSeconds: 15,
        dragSeconds: 15,
        panFrameP95Ms: [...panFrames].sort((a, b) => a - b)[Math.floor(panFrames.length * 0.95)],
        dragFrameP95Ms: [...dragFrames].sort((a, b) => a - b)[Math.floor(dragFrames.length * 0.95)],
        frameSamples: frames.length,
        frameP95Ms: p95,
      };
      await testInfo.attach('benchmark-metrics', {
        body: JSON.stringify(metrics, null, 2),
        contentType: 'application/json',
      });
      expect(Math.max(...loads)).toBeLessThanOrEqual(2000);
      expect(sortedSaves[4]).toBeLessThanOrEqual(1000);
      expect(metrics.panFrameP95Ms).toBeLessThanOrEqual(32);
      expect(metrics.dragFrameP95Ms).toBeLessThanOrEqual(32);
    },
  );
