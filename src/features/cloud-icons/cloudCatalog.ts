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
const normalized = (value: string) => value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function searchCloudIcons(icons: CloudIcon[], query: string, provider = '', category = '', edition = '') {
  const q = normalized(query);
  const words = q.split(' ').filter(Boolean);
  return icons.filter(icon => (!provider || icon.provider === provider) && (!category || icon.category === category) && (!edition || (edition === 'legacy' ? icon.legacy : !icon.legacy)))
    .map(icon => {
      const name = normalized(icon.name), aliases = normalized(icon.aliases.join(' '));
      const haystack = normalized([icon.name, ...icon.aliases, icon.provider, icon.category].join(' '));
      const match = words.every(word => haystack.includes(word)) || (q && haystack.replaceAll(' ', '').includes(q.replaceAll(' ', '')));
      const rank = name === q ? 0 : name.startsWith(q) ? 1 : aliases.includes(q) ? 2 : 3;
      return { icon, match: !q || match, rank };
    }).filter(item => item.match).sort((a,b) => a.rank-b.rank || Number(a.icon.legacy)-Number(b.icon.legacy) || a.icon.provider.localeCompare(b.icon.provider) || a.icon.name.localeCompare(b.icon.name) || a.icon.id.localeCompare(b.icon.id)).map(item => item.icon);
}
export async function loadCloudCatalog(): Promise<CloudIcon[]> {
  const [aws, google] = await Promise.all([import('./awsIcons'), import('./googleIcons')]);
  return [...aws.default, ...google.default];
}
