import { z } from '../../../shared/lib/schemaValidation';

export class DocumentError extends Error {
  constructor(
    public code:
      | 'VALIDATION'
      | 'NOT_FOUND'
      | 'ALREADY_EXISTS'
      | 'CONFLICT'
      | 'QUOTA'
      | 'UNAVAILABLE'
      | 'CORRUPT'
      | 'UNSUPPORTED_VERSION',
    message: string,
  ) {
    super(message);
    this.name = 'DocumentError';
  }
}
export const limits = {
  elements: 2000,
  connectors: 2000,
  points: 100000,
  assets: 10 * 1024 ** 2,
  file: 20 * 1024 ** 2,
  pixels: 16000000,
};
const finite = z.number().finite();
const id = z.string().uuid();
const label = z
  .string()
  .refine((s) => [...s].length <= 10000, 'Text is limited to 10,000 characters');
export const nameSchema = z
  .string()
  .trim()
  .refine((s) => [...s].length >= 1 && [...s].length <= 120, 'Use a name of 1–120 characters');
export const styleSchema = z
  .object({
    fill: z.string().regex(/^#[\da-f]{6}$/i),
    stroke: z.string().regex(/^#[\da-f]{6}$/i),
    textColor: z.string().regex(/^#[\da-f]{6}$/i),
    strokeWidth: finite.min(0).max(16),
    fontSize: finite.min(8).max(96),
    opacity: finite.min(0).max(1),
  })
  .strict();
export const originalShapeNames = ['rectangle', 'ellipse', 'diamond'] as const;
export const nativeSymbolNames = [
  'person',
  'ai-chip',
  'bank',
  'umbrella',
  'dollar-sign',
  'dollar-coin',
  'government-building',
  'check',
  'check-circle',
  'clock',
  'alert-circle',
  'calendar',
  'progress',
  'minus',
  'arrow-down',
  'arrow-up',
  'arrow-left',
  'arrow-right',
  'arrow-down-circle',
  'arrows-up-down',
  'refresh',
] as const;
export function isNativeSymbol(shape: string): boolean {
  return nativeSymbolNames.some((name) => name === shape);
}
export const shapeNames = [
  ...originalShapeNames,
  ...nativeSymbolNames,
  'line',
  'bracket',
  'dashed-rectangle',
  'pill',
  'vertical-line',
  'slider',
  'quadrant-grid',
] as const;
const base = z.object({
  id,
  x: finite,
  y: finite,
  width: finite.positive(),
  height: finite.positive(),
  rotation: finite.min(0).lt(360),
  zIndex: z.number().int(),
  parentFrameId: id.nullable(),
});
export const elementSchema = z.discriminatedUnion('kind', [
  base
    .extend({
      kind: z.literal('shape'),
      shape: z.enum(shapeNames),
      text: label,
      style: styleSchema,
    })
    .strict(),
  base.extend({ kind: z.literal('note'), text: label, style: styleSchema }).strict(),
  base.extend({ kind: z.literal('text'), text: label, style: styleSchema }).strict(),
  base
    .extend({
      kind: z.literal('stroke'),
      points: z
        .array(z.tuple([finite, finite, finite.min(0).max(1)]))
        .min(2)
        .max(limits.points),
      style: styleSchema,
    })
    .strict(),
  base.extend({ kind: z.literal('image'), assetId: id, altText: label }).strict(),
  base.extend({ kind: z.literal('frame'), title: label, style: styleSchema }).strict(),
]);
const anchor = z
  .tuple([finite.min(0).max(1), finite.min(0).max(1)])
  .refine(([x, y]) => x === 0 || x === 1 || y === 0 || y === 1, 'Anchor must be on boundary');
export const connectorSchema = z
  .object({
    id,
    sourceId: id,
    targetId: id,
    sourceAnchor: anchor,
    targetAnchor: anchor,
    route: z.enum(['straight', 'elbow']),
    label,
    arrowEnd: z.enum(['none', 'target', 'both']),
    style: styleSchema,
    zIndex: z.number().int(),
  })
  .strict();
export const sceneSchema = z
  .object({
    elements: z.array(elementSchema).max(limits.elements),
    connectors: z.array(connectorSchema).max(limits.connectors),
  })
  .strict();
export const documentSchema = z
  .object({
    id,
    schemaVersion: z.union([z.literal(1), z.literal(2)]),
    name: nameSchema,
    revision: z.number().int().nonnegative(),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
    status: z.enum(['active', 'trashed']),
    trashedAt: z.string().datetime().nullable(),
    scene: sceneSchema,
  })
  .strict()
  .superRefine((document, context) => {
    if (
      document.schemaVersion === 1 &&
      document.scene.elements.some(
        (e) => e.kind === 'shape' && !originalShapeNames.some((name) => name === e.shape),
      )
    )
      context.addIssue({
        code: 'custom',
        path: ['schemaVersion'],
        message: 'These shapes require document version 2.',
      });
  });
export type Style = z.infer<typeof styleSchema>;
export type BoardElement = z.infer<typeof elementSchema>;
export type Connector = z.infer<typeof connectorSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type BoardDocument = z.infer<typeof documentSchema>;
export type Asset = {
  id: string;
  mime: 'image/png' | 'image/jpeg' | 'image/webp';
  byteLength: number;
  pixelWidth: number;
  pixelHeight: number;
  blob: Blob;
};
export type BoardFile = { document: BoardDocument; assets: Asset[] };
export const defaultStyle: Style = {
  fill: '#ffffff',
  stroke: '#747c91',
  textColor: '#26324b',
  strokeWidth: 1.5,
  fontSize: 16,
  opacity: 1,
};
export function validateScene(input: unknown, assets: Asset[]): Scene {
  const parsed = sceneSchema.safeParse(input);
  if (!parsed.success)
    throw new DocumentError(
      'VALIDATION',
      parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
    );
  const scene = parsed.data;
  const ids = new Set<string>();
  for (const item of [...scene.elements, ...scene.connectors]) {
    if (ids.has(item.id)) throw new DocumentError('VALIDATION', 'Duplicate object ID');
    ids.add(item.id);
  }
  const assetIds = new Set<string>();
  let bytes = 0;
  for (const asset of assets) {
    if (
      !id.safeParse(asset.id).success ||
      assetIds.has(asset.id) ||
      !['image/png', 'image/jpeg', 'image/webp'].includes(asset.mime) ||
      !(asset.blob instanceof Blob) ||
      asset.blob.type !== asset.mime ||
      asset.byteLength !== asset.blob.size ||
      !Number.isInteger(asset.pixelWidth) ||
      !Number.isInteger(asset.pixelHeight) ||
      asset.pixelWidth < 1 ||
      asset.pixelHeight < 1 ||
      asset.pixelWidth * asset.pixelHeight > limits.pixels
    )
      throw new DocumentError('VALIDATION', 'Invalid or duplicate raster asset');
    assetIds.add(asset.id);
    bytes += asset.byteLength;
  }
  if (bytes > limits.assets)
    throw new DocumentError('VALIDATION', 'Images exceed the 10 MiB document limit');
  const elements = new Map(scene.elements.map((e) => [e.id, e]));
  let points = 0;
  for (const el of scene.elements) {
    if (
      el.parentFrameId &&
      (el.kind === 'frame' || elements.get(el.parentFrameId)?.kind !== 'frame')
    )
      throw new DocumentError('VALIDATION', 'Invalid or nested frame');
    if (el.kind === 'image' && !assetIds.has(el.assetId))
      throw new DocumentError('VALIDATION', 'Missing image asset');
    if (el.kind === 'stroke') points += el.points.length;
  }
  if (points > limits.points) throw new DocumentError('VALIDATION', 'Too many drawing points');
  const pairs = new Set<string>();
  for (const c of scene.connectors) {
    const a = elements.get(c.sourceId);
    const b = elements.get(c.targetId);
    if (!a || !b || a.id === b.id || [a.kind, b.kind].some((k) => k === 'stroke' || k === 'frame'))
      throw new DocumentError('VALIDATION', 'Invalid connector endpoints');
    const key = JSON.stringify([c.sourceId, c.targetId, c.sourceAnchor, c.targetAnchor]);
    if (pairs.has(key)) throw new DocumentError('VALIDATION', 'This connector already exists');
    pairs.add(key);
  }
  return scene;
}
export function validateFile(input: unknown, rawAssets: unknown): BoardFile {
  const assetSchema = z
    .object({
      id: z.string().uuid(),
      mime: z.enum(['image/png', 'image/jpeg', 'image/webp']),
      byteLength: z.number().int().nonnegative(),
      pixelWidth: z.number().int().positive(),
      pixelHeight: z.number().int().positive(),
      blob: z.instanceof(Blob),
    })
    .strict();
  const parsedAssets = z.array(assetSchema).max(2000).safeParse(rawAssets);
  if (!parsedAssets.success) throw new DocumentError('CORRUPT', 'Invalid image asset records');
  const assets = parsedAssets.data;
  if (
    typeof input === 'object' &&
    input &&
    'schemaVersion' in input &&
    input.schemaVersion !== 1 &&
    input.schemaVersion !== 2
  )
    throw new DocumentError(
      'UNSUPPORTED_VERSION',
      'This document needs a different version of Yubu',
    );
  const result = documentSchema.safeParse(input);
  if (!result.success) throw new DocumentError('CORRUPT', 'Document metadata is invalid');
  if ((result.data.status === 'trashed') !== (result.data.trashedAt !== null))
    throw new DocumentError('CORRUPT', 'Invalid document lifecycle');
  return { document: { ...result.data, scene: validateScene(result.data.scene, assets) }, assets };
}
export function newDocument(
  name = 'Untitled board',
  scene: Scene = { elements: [], connectors: [] },
  schemaVersion: 1 | 2 = 2,
): BoardDocument {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    schemaVersion,
    name: nameSchema.parse(name),
    revision: 0,
    createdAt: now,
    updatedAt: now,
    status: 'active',
    trashedAt: null,
    scene,
  };
}
export function copyFile(
  file: BoardFile,
  name = `${file.document.name.slice(0, 100)} copy`,
): BoardFile {
  const ids = new Map(
    [...file.document.scene.elements, ...file.document.scene.connectors, ...file.assets].map(
      (item) => [item.id, crypto.randomUUID()],
    ),
  );
  const map = (value: string) => {
    const next = ids.get(value);
    if (!next) throw new DocumentError('VALIDATION', 'Missing reference');
    return next;
  };
  return {
    document: newDocument(name, {
      elements: file.document.scene.elements.map((e) => ({
        ...e,
        id: map(e.id),
        parentFrameId: e.parentFrameId ? map(e.parentFrameId) : null,
        ...(e.kind === 'image' ? { assetId: map(e.assetId) } : {}),
      })),
      connectors: file.document.scene.connectors.map((c) => ({
        ...c,
        id: map(c.id),
        sourceId: map(c.sourceId),
        targetId: map(c.targetId),
      })),
    }),
    assets: file.assets.map((a) => ({ ...a, id: map(a.id) })),
  };
}

export function documentWithScene(document: BoardDocument, scene: Scene): BoardDocument {
  const needsVersion2 = scene.elements.some(
    (e) => e.kind === 'shape' && !originalShapeNames.some((name) => name === e.shape),
  );
  return { ...document, schemaVersion: needsVersion2 ? 2 : document.schemaVersion, scene };
}
