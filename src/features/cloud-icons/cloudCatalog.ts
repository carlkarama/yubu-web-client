import { z } from '../../shared/lib/schemaValidation';
export type CloudIcon = {
  id: string;
  provider: 'AWS' | 'Google Cloud';
  name: string;
  category: string;
  edition: string;
  legacy: boolean;
  aliases: string[];
  sha256: string;
  pixelWidth: number;
  pixelHeight: number;
  byteLength: number;
  sourceUrl: string;
  sourcePath: string;
  image: string;
};
const normalized = (value: string) =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
export function searchCloudIcons(
  icons: CloudIcon[],
  query: string,
  provider = '',
  category = '',
  edition = '',
) {
  const q = normalized(query);
  const words = q.split(' ').filter(Boolean);
  return icons
    .filter(
      (icon) =>
        (!provider || icon.provider === provider) &&
        (!category || icon.category === category) &&
        (!edition || (edition === 'legacy' ? icon.legacy : !icon.legacy)),
    )
    .map((icon) => {
      const name = normalized(icon.name),
        aliases = normalized(icon.aliases.join(' '));
      const haystack = normalized(
        [icon.name, ...icon.aliases, icon.provider, icon.category].join(' '),
      );
      const match =
        words.every((word) => haystack.includes(word)) ||
        (q && haystack.replace(/ /g, '').includes(q.replace(/ /g, '')));
      const rank = name === q ? 0 : name.startsWith(q) ? 1 : aliases.includes(q) ? 2 : 3;
      return { icon, match: !q || match, rank };
    })
    .filter((item) => item.match)
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        Number(a.icon.legacy) - Number(b.icon.legacy) ||
        a.icon.provider.localeCompare(b.icon.provider) ||
        a.icon.name.localeCompare(b.icon.name) ||
        a.icon.id.localeCompare(b.icon.id),
    )
    .map((item) => item.icon);
}
const catalogSchema = z
  .array(
    z
      .object({
        id: z.string().min(1).max(300),
        provider: z.enum(['AWS', 'Google Cloud']),
        name: z.string().min(1).max(200),
        category: z.string().min(1).max(200),
        edition: z.string().min(1).max(60),
        legacy: z.boolean(),
        aliases: z.array(z.string().max(200)).max(50),
        sha256: z.string().regex(/^[a-f0-9]{64}$/),
        pixelWidth: z.number().int().positive().max(4000),
        pixelHeight: z.number().int().positive().max(4000),
        byteLength: z
          .number()
          .int()
          .positive()
          .max(1024 * 1024),
        sourceUrl: z.enum([
          'https://aws.amazon.com/architecture/icons/',
          'https://cloud.google.com/icons',
        ]),
        sourcePath: z.string().min(1).max(1000),
        image: z.string().max(1500000).startsWith('data:image/png;base64,'),
      })
      .strict(),
  )
  .max(1000)
  .refine(
    (icons) => new Set(icons.map((i) => i.id)).size === icons.length,
    'Duplicate cloud icon identities',
  );
export function parseCloudCatalog(value: unknown): CloudIcon[] {
  return catalogSchema.parse(value);
}
let loadedCatalog: Promise<CloudIcon[]> | null = null;
export async function loadCloudCatalog(): Promise<CloudIcon[]> {
  loadedCatalog ??= Promise.all(
    [
      new URL('./awsIcons.json', import.meta.url).href,
      new URL('./googleIcons.json', import.meta.url).href,
    ].map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Cloud icon catalog is unavailable.');
      return parseCloudCatalog(await response.json());
    }),
  )
    .then((packs) => packs.flat())
    .catch((error) => {
      loadedCatalog = null;
      throw error;
    });
  return loadedCatalog;
}
