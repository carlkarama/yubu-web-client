import { expect, it } from 'vitest';
import {
  instantiateTemplate,
  searchTemplates,
  templateCatalog,
  verifyTemplate,
} from './templateCatalog';
import { createTemplateDocument } from './templateCreation';

it('finds template aliases, categories, Unicode-normalized names and clear no-match states', () => {
  expect(searchTemplates('ＦＬＯＷＣＨＡＲＴ')[0].id).toBe('flowchart');
  expect(searchTemplates('', 'Process').every((t) => t.category === 'Process')).toBe(true);
  expect(searchTemplates('no-such-template')).toEqual([]);
  expect(searchTemplates('ideas').length).toBeGreaterThan(0);
});
it('instantiates independent validated seeds and rejects invalid board names', () => {
  for (const t of templateCatalog) {
    const a = instantiateTemplate(t.id),
      b = instantiateTemplate(t.id);
    expect(a.document.id).not.toBe(b.document.id);
    expect(a.document.scene.elements.map((e) => e.id)).not.toEqual(
      a.document.scene.elements.length ? b.document.scene.elements.map((e) => e.id) : ['blank'],
    );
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
it('ships nineteen purpose-built editable seeds with correct references and no baked images', () => {
  expect(templateCatalog).toHaveLength(19);
  for (const t of templateCatalog.filter((t) => t.id !== 'blank')) {
    const seed = instantiateTemplate(t.id);
    expect(seed.document.scene.elements.length).toBeGreaterThan(2);
    if (!['flowchart', 'brainstorm', 'mixed'].includes(t.id))
      expect(seed.document.scene.elements.some((e) => 'text' in e && e.text.includes(t.name))).toBe(
        true,
      );
    expect(seed.assets).toHaveLength(0);
    expect(seed.document.scene.elements.some((e) => e.kind === 'image')).toBe(false);
  }
  const prompts = instantiateTemplate('scamper').document.scene;
  expect(prompts.elements.filter((e) => e.kind === 'frame')).toHaveLength(7);
  const chart = instantiateTemplate('org-chart').document.scene;
  expect(chart.connectors).toHaveLength(6);
});

it('verifies every published scene digest and rejects altered content', async () => {
  for (const entry of templateCatalog)
    await expect(verifyTemplate(instantiateTemplate(entry.id), entry.id)).resolves.toBeUndefined();
  const file = instantiateTemplate('org-chart');
  file.document.scene.elements[0].x += 1;
  await expect(verifyTemplate(file, 'org-chart')).rejects.toThrow('could not be verified');
});
