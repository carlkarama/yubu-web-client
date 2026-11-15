import { expect, it } from 'vitest';
import { documentWithScene, newDocument, validateFile, type BoardFile } from '../domain/document';
import { makeElement } from '../../editor/sceneCommands';
import {
  deleteDocument,
  loadDocument,
  loadOriginalDocument,
  writeDocument,
} from './localDocuments';
import { encodeStoredFile } from './storedDocument';
import { backupBlob, importBackup } from '../../export/portableBackup';
async function legacyFile(): Promise<BoardFile> {
  const saved = await writeDocument(
    {
      document: newDocument(
        'Original board',
        { elements: [makeElement('rectangle', 0, 0)], connectors: [] },
        1,
      ),
      assets: [],
    },
    true,
  );
  const legacy: BoardFile = { ...saved, document: { ...saved.document, schemaVersion: 1 } };
  const raw = await encodeStoredFile(legacy);
  await new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('yubu-documents-v1', 1);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result,
        tx = db.transaction(['documents', 'checkpoints'], 'readwrite');
      tx.objectStore('documents').put(raw);
      tx.objectStore('checkpoints').put({ id: `${legacy.document.id}:1`, file: raw });
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
  return legacy;
}
function promoted(file: BoardFile): BoardFile {
  return {
    ...file,
    document: documentWithScene(file.document, {
      ...file.document.scene,
      elements: [...file.document.scene.elements, makeElement('person', 220, 0)],
    }),
  };
}
it('retains a real v1 original atomically, through later saves, and rejects stale writers', async () => {
  const legacy = await legacyFile();
  expect((await loadDocument(legacy.document.id)).document.schemaVersion).toBe(1);
  let next = await writeDocument(promoted(legacy));
  expect(next.document.schemaVersion).toBe(2);
  await expect(writeDocument(legacy)).rejects.toMatchObject({ code: 'CONFLICT' });
  for (let i = 0; i < 3; i++)
    next = await writeDocument({ ...next, document: { ...next.document, name: `Updated ${i}` } });
  expect(await loadOriginalDocument(legacy.document.id)).toEqual(legacy);
  const backup = JSON.parse(
    await (await backupBlob(await loadOriginalDocument(legacy.document.id))).text(),
  );
  expect(backup.schemaVersion).toBe(1);
  expect(backup.document.schemaVersion).toBe(1);
  expect(
    (await importBackup(new Blob([JSON.stringify(backup)]))).document.scene.elements,
  ).toHaveLength(1);
});
it('aborts both migration and retained-original writes on quota failure', async () => {
  const legacy = await legacyFile(),
    draft = promoted(legacy);
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (value, key) {
    if (
      value &&
      typeof value === 'object' &&
      'id' in value &&
      String(value.id).endsWith(':legacy-v1')
    )
      throw new DOMException('Fixture quota', 'QuotaExceededError');
    return key === undefined ? put.call(this, value) : put.call(this, value, key);
  };
  try {
    await expect(writeDocument(draft)).rejects.toMatchObject({ code: 'QUOTA' });
  } finally {
    IDBObjectStore.prototype.put = put;
  }
  expect(await loadDocument(legacy.document.id)).toEqual(legacy);
  await expect(loadOriginalDocument(legacy.document.id)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  expect(draft.document.scene.elements).toHaveLength(2);
});
it('permanent deletion also removes the retained legacy copy', async () => {
  const migrated = await writeDocument(promoted(await legacyFile()));
  const trashed = await writeDocument({
    ...migrated,
    document: { ...migrated.document, status: 'trashed', trashedAt: new Date().toISOString() },
  });
  await deleteDocument(trashed.document.id, trashed.document.revision);
  await expect(loadOriginalDocument(trashed.document.id)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
});
it('accepts both honest formats and rejects new shapes disguised as v1 or envelope mismatch', async () => {
  const current = promoted(await legacyFile());
  expect(() => validateFile({ ...current.document, schemaVersion: 1 }, current.assets)).toThrow();
  const content = JSON.parse(await (await backupBlob(current)).text());
  content.schemaVersion = 1;
  await expect(importBackup(new Blob([JSON.stringify(content)]))).rejects.toThrow(
    'versions must agree',
  );
  for (const kind of ['person', 'ai-chip', 'line', 'bracket', 'dashed-rectangle'] as const) {
    expect(
      validateFile(
        newDocument('Shape', { elements: [makeElement(kind, 0, 0)], connectors: [] }),
        [],
      ).document.schemaVersion,
    ).toBe(2);
  }
});
