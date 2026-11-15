import { renderToStaticMarkup } from 'react-dom/server';
import fontUrl from '@fontsource/inter/files/inter-latin-400-normal.woff2?url';
import type { BoardFile, Scene } from '../documents/domain/document';
import { DocumentError, limits } from '../documents/domain/document';
import { blobBase64 } from '../documents/storage/rasterAssets';
import { SceneArtwork } from '../editor/components/SceneArtwork';
import { expandSelection, sceneBounds } from '../editor/sceneCommands';
export function exportScene(scene: Scene, selected: string[] | null): Scene {
  if (selected === null) return scene;
  const ids = expandSelection(scene, selected);
  for (const c of scene.connectors)
    if (ids.has(c.id)) {
      ids.add(c.sourceId);
      ids.add(c.targetId);
    }
  return {
    elements: scene.elements.filter((e) => ids.has(e.id)),
    connectors: scene.connectors.filter((c) => ids.has(c.sourceId) && ids.has(c.targetId)),
  };
}
let fontData: Promise<string> | null = null;
export async function visualSvg(
  file: BoardFile,
  selected: string[] | null,
  background: 'transparent' | 'light' | 'dark' = 'transparent',
): Promise<{ blob: Blob; width: number; height: number }> {
  const scene = exportScene(file.document.scene, selected);
  if (!scene.elements.length)
    throw new DocumentError(
      'VALIDATION',
      'Add something to the board, or select elements to export.',
    );
  const b = sceneBounds(scene, 24);
  const urls = Object.fromEntries(
    await Promise.all(
      file.assets.map(async (a) => [a.id, `data:${a.mime};base64,${await blobBase64(a.blob)}`]),
    ),
  );
  fontData ??= fetch(fontUrl)
    .then((r) => {
      if (!r.ok)
        throw new Error('Bundled font is unavailable. Reconnect once to export, then try again.');
      return r.blob();
    })
    .then(blobBase64)
    .catch((e) => {
      fontData = null;
      throw e;
    });
  const font = await fontData;
  const markup = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={Math.ceil(b.width)}
      height={Math.ceil(b.height)}
      viewBox={`${b.x} ${b.y} ${b.width} ${b.height}`}
    >
      <style>{`@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900;}`}</style>
      {background !== 'transparent' && (
        <rect
          x={b.x}
          y={b.y}
          width={b.width}
          height={b.height}
          fill={background === 'dark' ? '#000000' : '#ffffff'}
        />
      )}
      <SceneArtwork
        scene={scene}
        assetUrls={urls}
        appearance={background === 'dark' ? 'dark' : 'light'}
      />
    </svg>,
  );
  return {
    blob: new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }),
    width: b.width,
    height: b.height,
  };
}
export async function visualPng(
  svg: { blob: Blob; width: number; height: number },
  scale: number,
): Promise<Blob> {
  const width = Math.max(1, Math.ceil(svg.width * scale)),
    height = Math.max(1, Math.ceil(svg.height * scale));
  if (width * height > limits.pixels || width > 32767 || height > 32767)
    throw new DocumentError('VALIDATION', 'Image is too large. Reduce the export scale.');
  const url = URL.createObjectURL(svg.blob);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Could not render image. Try SVG export.'));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('PNG rendering is unavailable. Try SVG.');
    context.drawImage(image, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed. Try SVG.'))),
        'image/png',
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
