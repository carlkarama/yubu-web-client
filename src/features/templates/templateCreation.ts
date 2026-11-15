import { DocumentError, type BoardFile } from '../documents/domain/document';
import { loadDocument, writeDocument } from '../documents/storage/localDocuments';

// Reusing an operation ID makes a retry safe even if its earlier commit succeeded.
export async function createTemplateDocument(file: BoardFile): Promise<BoardFile> {
  try {
    return await writeDocument(file, true);
  } catch (error) {
    try {
      const existing = await loadDocument(file.document.id);
      if (
        existing.document.name === file.document.name &&
        existing.document.status === 'active' &&
        JSON.stringify(existing.document.scene) === JSON.stringify(file.document.scene) &&
        existing.assets.length === file.assets.length &&
        existing.assets.every((a) =>
          file.assets.some((b) => b.id === a.id && b.byteLength === a.byteLength),
        )
      )
        return existing;
    } catch {
      /* The original storage error is the useful recovery message. */
    }
    if (error instanceof DocumentError && error.code === 'ALREADY_EXISTS')
      throw new DocumentError(
        'CONFLICT',
        'This board changed after creation. Reopen it from your library.',
      );
    throw error;
  }
}
