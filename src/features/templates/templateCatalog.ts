import { templates, type TemplateName, templateFile } from './boardTemplates';
import { templateManifest } from './templateManifest';
import { templateDigest } from './templateFingerprint';
import { originalTemplates } from './originalTemplates';
import { nameSchema, validateFile, type BoardFile } from '../documents/domain/document';

export type TemplateEntry = {
  id: TemplateName;
  name: string;
  description: string;
  category: string;
  tags: string[];
  aliases: string[];
  version: string;
  summary: string;
};
export const templateCatalog: TemplateEntry[] = [
  ...templates.map((t) => ({
    ...t,
    category: t.id === 'blank' ? 'General' : t.id === 'flowchart' ? 'Process' : 'Brainstorming',
    tags: t.id === 'flowchart' ? ['workflow', 'process'] : ['ideas', 'planning'],
    aliases: t.id === 'flowchart' ? ['flowchart'] : [],
    version: '1.0.0',
    summary: t.description,
  })),
  ...originalTemplates.map((t) => ({
    ...t,
    tags: [...t.tags],
    aliases: t.id === 'org-chart' ? ['organization chart', 'organisation chart'] : [],
    version: '1.0.0',
  })),
];
const normalized = (s: string) => s.normalize('NFKC').trim().toLocaleLowerCase();
export function searchTemplates(query: string, category = 'All', entries = templateCatalog) {
  const q = normalized(query);
  const score = (t: TemplateEntry) => {
    const name = normalized(t.name);
    if (!q || name === q) return 0;
    if (name.startsWith(q)) return 1;
    if ([...t.aliases, ...t.tags].some((s) => normalized(s).includes(q))) return 2;
    return q
      .split(/\s+/)
      .every((s) => normalized(`${t.name} ${t.description} ${t.tags.join(' ')}`).includes(s))
      ? 3
      : 4;
  };
  return entries
    .filter((t) => (category === 'All' || t.category === category) && score(t) < 4)
    .sort(
      (a, b) => score(a) - score(b) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
    );
}
export function instantiateTemplate(id: TemplateName, name?: string): BoardFile {
  const entry = templateCatalog.find((t) => t.id === id);
  if (!entry) throw new Error('This template is unavailable. Choose another template.');
  const file = templateFile(id);
  file.document.name = nameSchema.parse(name ?? entry.name);
  if (file.document.scene.elements.length > 500 || file.document.scene.connectors.length > 500)
    throw new Error('This template exceeds the supported seed size.');
  return validateFile(file.document, file.assets);
}

export async function verifyTemplate(file: BoardFile, id: TemplateName) {
  const expected = templateManifest[id];
  if (
    !expected ||
    expected.version !== templateCatalog.find((t) => t.id === id)?.version ||
    (await templateDigest(file)) !== expected.seedDigest
  )
    throw new Error('This template could not be verified. Reload the app and try again.');
}
