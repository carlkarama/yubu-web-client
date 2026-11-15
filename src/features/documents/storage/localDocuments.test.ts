import { describe, it, expect } from 'vitest';
import { newDocument, DocumentError } from '../domain/document';
import { writeDocument, loadDocument, deleteDocument, recoverDocument } from './localDocuments';
describe('atomic local document storage', () => {
  it('creates, reloads and saves using optimistic revisions', async () => {
    const first = await writeDocument({ document: newDocument(), assets: [] }, true);
    expect(first.document.revision).toBe(1);
    expect((await loadDocument(first.document.id)).document).toEqual(first.document);
    const saved = await writeDocument({
      ...first,
      document: { ...first.document, name: 'Changed' },
    });
    expect(saved.document.revision).toBe(2);
  });
  it('rejects a stale writer without losing committed content', async () => {
    const first = await writeDocument({ document: newDocument(), assets: [] }, true);
    await writeDocument({ ...first, document: { ...first.document, name: 'First tab' } });
    await expect(
      writeDocument({ ...first, document: { ...first.document, name: 'Stale tab' } }),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
    expect((await loadDocument(first.document.id)).document.name).toBe('First tab');
  });
  it('allows only one simultaneous writer at a revision', async () => {
    const first = await writeDocument({ document: newDocument(), assets: [] }, true);
    const outcomes = await Promise.allSettled([writeDocument(first), writeDocument(first)]);
    expect(outcomes.filter((x) => x.status === 'fulfilled')).toHaveLength(1);
    expect((await loadDocument(first.document.id)).document.revision).toBe(2);
  });
  it('rejects invalid input without changing the stored revision', async () => {
    const first = await writeDocument({ document: newDocument(), assets: [] }, true);
    await expect(
      writeDocument({ ...first, document: { ...first.document, name: '' } }),
    ).rejects.toBeInstanceOf(DocumentError);
    expect((await loadDocument(first.document.id)).document.revision).toBe(1);
  });
  it('requires trash and the current revision before permanent deletion', async () => {
    const first = await writeDocument({ document: newDocument(), assets: [] }, true);
    await expect(deleteDocument(first.document.id, 1)).rejects.toMatchObject({ code: 'CONFLICT' });
    const trash = await writeDocument({
      ...first,
      document: { ...first.document, status: 'trashed', trashedAt: new Date().toISOString() },
    });
    await expect(deleteDocument(first.document.id, 1)).rejects.toMatchObject({ code: 'CONFLICT' });
    await deleteDocument(first.document.id, trash.document.revision);
    await expect(loadDocument(first.document.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await deleteDocument(first.document.id, trash.document.revision);
  });
  it('recovers as a new copy without replacing the original', async () => {
    const first = await writeDocument({ document: newDocument('Important'), assets: [] }, true);
    const recovered = await recoverDocument(first.document.id);
    expect(recovered.document.id).not.toBe(first.document.id);
    expect(recovered.document.name).toContain('recovered');
    expect((await loadDocument(first.document.id)).document.revision).toBe(1);
  });
});

it('does not allow edits to sneak into trashed records through a metadata change', async () => {
  const first = await writeDocument({ document: newDocument('Keep original'), assets: [] }, true);
  const trashed = await writeDocument({
    ...first,
    document: { ...first.document, status: 'trashed', trashedAt: new Date().toISOString() },
  });
  await expect(
    writeDocument({ ...trashed, document: { ...trashed.document, name: 'Changed while trashed' } }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  const restored = await writeDocument({
    ...trashed,
    document: { ...trashed.document, status: 'active', trashedAt: null },
  });
  expect(restored.document.name).toBe('Keep original');
});
