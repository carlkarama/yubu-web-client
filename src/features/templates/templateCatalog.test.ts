import { expect, it } from 'vitest';
import { instantiateTemplate, searchTemplates, templateCatalog } from './templateCatalog';
import { createTemplateDocument } from './templateCreation';

it('finds template aliases, categories, Unicode-normalized names and clear no-match states', () => {
  expect(searchTemplates('ＦＬＯＷＣＨＡＲＴ')[0].id).toBe('flowchart');
  expect(searchTemplates('', 'Process').every((t) => t.category === 'Process')).toBe(true);
  expect(searchTemplates('no-such-template')).toEqual([]);
  expect(searchTemplates('ideas').length).toBeGreaterThan(0);
});
it('instantiates independent validated seeds and rejects invalid board names', () => {
  for (const t of templateCatalog) {
    const a = instantiateTemplate(t.id), b = instantiateTemplate(t.id);
    expect(a.document.id).not.toBe(b.document.id);
    expect(a.document.scene.elements.map((e) => e.id)).not.toEqual(
      a.document.scene.elements.length ? b.document.scene.elements.map((e) => e.id) : ['blank']);
  }
  expect(() => instantiateTemplate('blank', ' ')).toThrow();
});
it('reconciles retried creation without duplicating or overwriting a committed board', async () => {
  const file = instantiateTemplate('flowchart');
  const first = await createTemplateDocument(file);
  const retry = await createTemplateDocument(file);
  expect(retry.document.id).toBe(first.document.id);
  expect(retry.document.revision).toBe(first.document.revision);
  const changed = { ...file, document: { ...file.document, name: 'Different content' } };
  await expect(createTemplateDocument(changed)).rejects.toThrow('changed after creation');
});
