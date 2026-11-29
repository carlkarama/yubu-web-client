import {
  defaultStyle,
  isNativeSymbol,
  shapeNames,
  type BoardElement,
  type Connector,
  type Scene,
} from '../documents/domain/document';
export type Point = { x: number; y: number };
export type Camera = Point & { zoom: number };
export const emptyScene = (): Scene => ({ elements: [], connectors: [] });
export function makeElement(
  kind: BoardElement['kind'] | (typeof shapeNames)[number],
  x: number,
  y: number,
): BoardElement {
  const base = {
    id: crypto.randomUUID(),
    x,
    y,
    width: 180,
    height: 100,
    rotation: 0,
    zIndex: Date.now(),
    parentFrameId: null,
  };
  if (kind === 'note')
    return {
      ...base,
      kind,
      width: 180,
      height: 160,
      text: 'A new idea',
      style: { ...defaultStyle, fill: '#fff0a8', stroke: '#e6d58a', strokeWidth: 0 },
    };
  if (kind === 'text')
    return {
      ...base,
      kind,
      text: 'Add your text',
      style: { ...defaultStyle, fontSize: 24, strokeWidth: 0 },
    };
  if (kind === 'frame')
    return {
      ...base,
      kind,
      title: 'Group',
      style: { ...defaultStyle, fill: '#f3f5fb', stroke: '#b9c2d5' },
    };
  if (kind === 'stroke')
    return {
      ...base,
      kind,
      points: [
        [0, 0, 0.5],
        [1, 1, 0.5],
      ],
      style: { ...defaultStyle, stroke: '#4556b8', strokeWidth: 3 },
    };
  if (kind === 'image') throw new Error('Create images with a validated raster asset');
  const shape = shapeNames.find((name) => name === kind) ?? 'rectangle';
  const glyph = isNativeSymbol(shape);
  const annotation = shape === 'line' || shape === 'bracket';
  return {
    ...base,
    width: glyph ? 120 : annotation ? 260 : base.width,
    height: glyph ? 120 : annotation ? 48 : base.height,
    kind: 'shape',
    shape,
    text:
      shape === 'ai-chip'
        ? 'AI'
        : glyph || annotation || shape === 'dashed-rectangle'
          ? ''
          : 'New step',
    style: { ...defaultStyle },
  };
}
export function makeConnector(sourceId: string, targetId: string): Connector {
  return {
    id: crypto.randomUUID(),
    sourceId,
    targetId,
    sourceAnchor: [1, 0.5],
    targetAnchor: [0, 0.5],
    route: 'elbow',
    label: '',
    arrowEnd: 'target',
    style: { ...defaultStyle, stroke: '#8793ab' },
    zIndex: 0,
  };
}
export function labelOf(el: BoardElement): string {
  return el.kind === 'frame'
    ? el.title
    : el.kind === 'image'
      ? el.altText
      : el.kind === 'stroke'
        ? 'Freehand stroke'
        : el.text ||
          (el.kind === 'shape' ? (el.shape === 'ai-chip' ? 'AI chip' : el.shape) : 'Text');
}
export function expandSelection(scene: Scene, ids: string[]): Set<string> {
  return new Set([
    ...ids,
    ...scene.elements
      .filter((e) => e.parentFrameId && ids.includes(e.parentFrameId))
      .map((e) => e.id),
  ]);
}
export function removeSelection(scene: Scene, ids: string[]): Scene {
  const selected = expandSelection(scene, ids);
  return {
    elements: scene.elements.filter((e) => !selected.has(e.id)),
    connectors: scene.connectors.filter(
      (c) => !selected.has(c.id) && !selected.has(c.sourceId) && !selected.has(c.targetId),
    ),
  };
}
export function moveSelection(scene: Scene, ids: string[], dx: number, dy: number): Scene {
  const selected = expandSelection(scene, ids);
  return {
    ...scene,
    elements: scene.elements.map((e) =>
      selected.has(e.id) ? { ...e, x: e.x + dx, y: e.y + dy } : e,
    ),
  };
}
export function duplicateSelection(scene: Scene, ids: string[]): { scene: Scene; ids: string[] } {
  const selected = expandSelection(scene, ids);
  const topIndex = Math.max(
    0,
    ...scene.elements.map((e) => e.zIndex),
    ...scene.connectors.map((c) => c.zIndex),
  );
  const mapping = new Map(
    scene.elements.filter((e) => selected.has(e.id)).map((e) => [e.id, crypto.randomUUID()]),
  );
  const elements = scene.elements
    .filter((e) => selected.has(e.id))
    .sort((a, b) => a.zIndex - b.zIndex || a.id.localeCompare(b.id))
    .map((e, index) => ({
      ...e,
      id: mapping.get(e.id) ?? e.id,
      zIndex: topIndex + index + 1,
      x: e.x + 32,
      y: e.y + 32,
      parentFrameId: e.parentFrameId ? (mapping.get(e.parentFrameId) ?? null) : null,
    }));
  const connectors = scene.connectors
    .filter((c) => mapping.has(c.sourceId) && mapping.has(c.targetId))
    .map((c) => ({
      ...c,
      id: crypto.randomUUID(),
      sourceId: mapping.get(c.sourceId) ?? c.sourceId,
      targetId: mapping.get(c.targetId) ?? c.targetId,
    }));
  return {
    scene: {
      elements: [...scene.elements, ...elements],
      connectors: [...scene.connectors, ...connectors],
    },
    ids: elements.map((e) => e.id),
  };
}
export function groupSelection(scene: Scene, ids: string[]): Scene {
  const elements = scene.elements.filter((e) => ids.includes(e.id));
  if (!elements.length || elements.some((e) => e.kind === 'frame' || e.parentFrameId))
    throw new Error('Choose ungrouped elements to make a group. Nested groups are not supported.');
  const bounds = sceneBounds({ elements, connectors: [] }, 24);
  const frame = {
    ...makeElement('frame', bounds.x, bounds.y),
    width: bounds.width,
    height: bounds.height,
  };
  return {
    ...scene,
    elements: [
      frame,
      ...scene.elements.map((e) => (ids.includes(e.id) ? { ...e, parentFrameId: frame.id } : e)),
    ],
  };
}
export function ungroupSelection(scene: Scene, ids: string[]): Scene {
  const frames = new Set(
    scene.elements
      .filter(
        (e) =>
          (ids.includes(e.id) && e.kind === 'frame') || (ids.includes(e.id) && e.parentFrameId),
      )
      .map((e) => (e.kind === 'frame' ? e.id : e.parentFrameId)),
  );
  return {
    ...scene,
    elements: scene.elements
      .filter((e) => !frames.has(e.id))
      .map((e) => (frames.has(e.parentFrameId) ? { ...e, parentFrameId: null } : e)),
  };
}
export function alignSelection(
  scene: Scene,
  ids: string[],
  mode: 'left' | 'center' | 'top' | 'distribute',
): Scene {
  const elements = scene.elements.filter((e) => ids.includes(e.id) && e.kind !== 'frame');
  if (elements.length < 2) return scene;
  const minX = Math.min(...elements.map((e) => e.x));
  const minY = Math.min(...elements.map((e) => e.y));
  const center = (minX + Math.max(...elements.map((e) => e.x + e.width))) / 2;
  const sorted = [...elements].sort((a, b) => a.x - b.x);
  const last = sorted[sorted.length - 1];
  const gap =
    (last.x + last.width - minX - elements.reduce((n, e) => n + e.width, 0)) /
    (elements.length - 1);
  const xs = new Map<string, number>();
  let cursor = minX;
  for (const e of sorted) {
    xs.set(e.id, cursor);
    cursor += e.width + gap;
  }
  return {
    ...scene,
    elements: scene.elements.map((e) =>
      !ids.includes(e.id) || e.kind === 'frame'
        ? e
        : {
            ...e,
            x:
              mode === 'left'
                ? minX
                : mode === 'center'
                  ? center - e.width / 2
                  : mode === 'distribute'
                    ? (xs.get(e.id) ?? e.x)
                    : e.x,
            y: mode === 'top' ? minY : e.y,
          },
    ),
  };
}
export function rotatePoint(point: Point, center: Point, degrees: number): Point {
  const a = (degrees * Math.PI) / 180;
  const x = point.x - center.x;
  const y = point.y - center.y;
  return {
    x: center.x + x * Math.cos(a) - y * Math.sin(a),
    y: center.y + x * Math.sin(a) + y * Math.cos(a),
  };
}
export function elementBounds(e: BoardElement) {
  const center = { x: e.x + e.width / 2, y: e.y + e.height / 2 };
  const points = [
    [e.x, e.y],
    [e.x + e.width, e.y],
    [e.x + e.width, e.y + e.height],
    [e.x, e.y + e.height],
  ].map(([x, y]) => rotatePoint({ x, y }, center, e.rotation));
  return {
    x: Math.min(...points.map((p) => p.x)),
    y: Math.min(...points.map((p) => p.y)),
    right: Math.max(...points.map((p) => p.x)),
    bottom: Math.max(...points.map((p) => p.y)),
  };
}
export function sceneBounds(scene: Scene, padding = 24) {
  if (!scene.elements.length) return { x: 0, y: 0, width: 800, height: 600 };
  const boxes = scene.elements.map(elementBounds);
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  // Labels sit at connector midpoints; include a conservative text extent.
  const labels = scene.connectors.flatMap((c) => {
    const points = connectorPoints(c, scene);
    if (!points) return [];
    const mid = { x: (points.a.x + points.b.x) / 2, y: (points.a.y + points.b.y) / 2 };
    return [
      {
        x: mid.x - c.label.length * c.style.fontSize * 0.35,
        y: mid.y - c.style.fontSize,
        right: mid.x + c.label.length * c.style.fontSize * 0.35,
        bottom: mid.y + c.style.fontSize,
      },
    ];
  });
  const all = [...boxes, ...labels];
  const left = Math.min(x, ...all.map((b) => b.x));
  const top = Math.min(y, ...all.map((b) => b.y));
  return {
    x: left - padding,
    y: top - padding,
    width: Math.max(...all.map((b) => b.right)) - left + padding * 2,
    height: Math.max(...all.map((b) => b.bottom)) - top + padding * 2,
  };
}
export function connectorPoints(c: Connector, scene: Scene) {
  const source = scene.elements.find((e) => e.id === c.sourceId);
  const target = scene.elements.find((e) => e.id === c.targetId);
  const at = (e: BoardElement, anchor: [number, number]) =>
    rotatePoint(
      { x: e.x + e.width * anchor[0], y: e.y + e.height * anchor[1] },
      { x: e.x + e.width / 2, y: e.y + e.height / 2 },
      e.rotation,
    );
  return source && target ? { a: at(source, c.sourceAnchor), b: at(target, c.targetAnchor) } : null;
}
export function connectorPath(c: Connector, scene: Scene) {
  const points = connectorPoints(c, scene);
  if (!points) return '';
  const { a, b } = points;
  return c.route === 'straight'
    ? `M${a.x},${a.y} L${b.x},${b.y}`
    : `M${a.x},${a.y} H${(a.x + b.x) / 2} V${b.y} H${b.x}`;
}
export function screenToWorld(point: Point, camera: Camera): Point {
  return { x: (point.x - camera.x) / camera.zoom, y: (point.y - camera.y) / camera.zoom };
}
export function fitCamera(scene: Scene, width: number, height: number): Camera {
  const b = sceneBounds(scene, 80);
  const zoom = Math.max(0.1, Math.min(1.4, width / b.width, height / b.height));
  return {
    x: width / 2 - (b.x + b.width / 2) * zoom,
    y: height / 2 - (b.y + b.height / 2) * zoom,
    zoom,
  };
}
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
export function wrapText(text: string, width: number, fontSize: number): string[] {
  const length = Math.max(1, Math.floor((width - 28) / (fontSize * 0.6)));
  return text.split('\n').flatMap((line) => {
    const result: string[] = [];
    let pending = Array.from(graphemes.segment(line), (part) => part.segment);
    while (pending.length > length) {
      let split = pending.lastIndexOf(' ', length);
      if (split <= 0) split = length;
      result.push(pending.slice(0, split).join(''));
      pending = pending.slice(split);
      while (pending[0] === ' ') pending.shift();
    }
    result.push(pending.join(''));
    return result;
  });
}

export function makeStroke(points: Point[], id: string = crypto.randomUUID()): BoardElement {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (const p of points) {
    left = Math.min(left, p.x);
    top = Math.min(top, p.y);
    right = Math.max(right, p.x);
    bottom = Math.max(bottom, p.y);
  }
  const path = points.length === 1 ? [points[0], points[0]] : points;
  return {
    id,
    kind: 'stroke',
    x: left,
    y: top,
    width: Math.max(1, right - left),
    height: Math.max(1, bottom - top),
    rotation: 0,
    zIndex: Date.now(),
    parentFrameId: null,
    points: path.map((p) => [p.x - left, p.y - top, 0.5]),
    style: { ...defaultStyle, stroke: '#5265ba', strokeWidth: 3 },
  };
}
