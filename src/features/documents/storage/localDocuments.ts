import { DocumentError, validateFile, copyFile, type BoardFile } from '../domain/document';

const databaseName = 'yubu-documents-v1';
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore('documents', { keyPath: 'document.id' });
      db.createObjectStore('checkpoints', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new DocumentError('UNAVAILABLE','Local storage is unavailable. Keep this tab open and download a backup.'));
    request.onblocked = () => reject(new DocumentError('UNAVAILABLE','Close older Yubu tabs to open storage.'));
  });
}
function requestValue<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve,reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
}
function translated(error: unknown): DocumentError {
  if (error instanceof DocumentError) return error;
  return new DocumentError(error instanceof DOMException && error.name === 'QuotaExceededError' ? 'QUOTA' : 'UNAVAILABLE', error instanceof DOMException && error.name === 'QuotaExceededError' ? 'Storage is full. Download a backup, free space and retry.' : 'Could not save locally. Keep this tab open and download a backup.');
}
export async function listDocuments(): Promise<BoardFile[]> {
  const db = await openDatabase();
  try {
    const values: unknown[] = await requestValue(db.transaction('documents').objectStore('documents').getAll());
    // Keep the list available even when a single record is corrupt; open/recovery validates it.
    return values.flatMap(value => {
      if (!value || typeof value !== 'object' || !('document' in value) || !('assets' in value) || !Array.isArray(value.assets)) return [];
      try { return [validateFile(value.document, value.assets)]; } catch { return []; }
    }).sort((a,b) => b.document.updatedAt.localeCompare(a.document.updatedAt) || a.document.id.localeCompare(b.document.id));
  } finally { db.close(); }
}
export async function loadDocument(id: string): Promise<BoardFile> {
  const db = await openDatabase();
  try {
    const value: unknown = await requestValue(db.transaction('documents').objectStore('documents').get(id));
    if (!value) throw new DocumentError('NOT_FOUND','This local board was not found. It may be in another browser profile.');
    if (typeof value !== 'object' || !('document' in value) || !('assets' in value) || !Array.isArray(value.assets)) throw new DocumentError('CORRUPT','This record cannot be read. Try a recovery copy or import a backup.');
    return validateFile(value.document, value.assets);
  } finally { db.close(); }
}
export async function writeDocument(file: BoardFile, create = false): Promise<BoardFile> {
  const valid = validateFile(file.document, file.assets);
  const db = await openDatabase();
  try {
    return await new Promise<BoardFile>((resolve,reject) => {
      const tx = db.transaction(['documents','checkpoints'], 'readwrite');
      const docs = tx.objectStore('documents'); const checkpoints = tx.objectStore('checkpoints');
      let error: DocumentError | undefined; let saved: BoardFile;
      tx.oncomplete = () => { resolve(saved); };
      tx.onabort = () => reject(error ?? translated(tx.error));
      tx.onerror = () => { /* onabort reports the final transaction result */ };
      const read = docs.get(valid.document.id);
      read.onsuccess = () => {
        const previous: BoardFile | undefined = read.result;
        if ((create && previous) || (!create && !previous)) { error = new DocumentError(create ? 'ALREADY_EXISTS' : 'NOT_FOUND', 'Board identity changed. Reload before saving.'); tx.abort(); return; }
        if (previous && previous.document.revision !== valid.document.revision) { error = new DocumentError('CONFLICT','Another tab saved a newer version. Download your changes, then reload.'); tx.abort(); return; }
        if (previous?.document.status === 'trashed' && valid.document.status === 'trashed' && previous.document.name === valid.document.name && JSON.stringify(previous.document.scene) !== JSON.stringify(valid.document.scene)) { error = new DocumentError('CONFLICT','Restore this board before editing.'); tx.abort(); return; }
        const referenced = new Set(valid.document.scene.elements.flatMap(e => e.kind === 'image' ? [e.assetId] : []));
        saved = { document: { ...valid.document, revision: (previous?.document.revision ?? 0) + 1, updatedAt: new Date().toISOString() }, assets: valid.assets.filter(a => referenced.has(a.id)) };
        docs.put(saved);
        checkpoints.put({ id: `${saved.document.id}:${saved.document.revision}`, file: saved });
        if (previous && previous.document.revision > 1) checkpoints.delete(`${saved.document.id}:${previous.document.revision - 1}`);
      };
    });
  } catch (error) { throw translated(error); } finally { db.close(); }
}
export async function deleteDocument(id: string, expectedRevision: number): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve,reject) => {
      const tx = db.transaction(['documents','checkpoints'],'readwrite');
      let failure: DocumentError | undefined;
      tx.oncomplete = () => resolve(); tx.onabort = () => reject(failure ?? translated(tx.error));
      const store = tx.objectStore('documents'); const read = store.get(id);
      read.onsuccess = () => {
        const file: BoardFile | undefined = read.result;
        if (!file) return;
        if (file.document.status !== 'trashed' || file.document.revision !== expectedRevision) { failure = new DocumentError('CONFLICT','Board changed or is not in Trash. Reload first.'); tx.abort(); return; }
        store.delete(id);
        const checkpoints = tx.objectStore('checkpoints');
        checkpoints.delete(`${id}:${file.document.revision}`); checkpoints.delete(`${id}:${file.document.revision - 1}`);
      };
    });
  } finally { db.close(); }
}
export async function recoverDocument(id: string): Promise<BoardFile> {
  const db = await openDatabase();
  let checkpoints: { id: string; file: BoardFile }[];
  try { checkpoints = await requestValue(db.transaction('checkpoints').objectStore('checkpoints').getAll()); }
  finally { db.close(); }
  const candidates = checkpoints.filter(c => c.id.startsWith(`${id}:`)).sort((a,b) => b.file.document.revision - a.file.document.revision);
  for (const c of candidates) {
    try {
      const valid = validateFile(c.file.document,c.file.assets);
      return await writeDocument(copyFile(valid,`${valid.document.name.slice(0,100)} recovered`),true);
    } catch (error) { if (error instanceof DocumentError && ['CORRUPT','VALIDATION','UNSUPPORTED_VERSION'].includes(error.code)) continue; throw error; }
  }
  throw new DocumentError('NOT_FOUND','No valid recovery checkpoint found. Import your downloaded backup.');
}
