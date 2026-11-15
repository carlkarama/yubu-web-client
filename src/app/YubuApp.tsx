import { diagnosticsBlob, recordDiagnostic } from '../shared/lib/localDiagnostics';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Download, RotateCcw } from 'lucide-react';
import { Modal } from '../shared/ui/Modal';
import { DocumentLibrary } from '../features/documents/DocumentLibrary';
import { BoardEditor } from '../features/editor/BoardEditor';
import { ExportDialog } from '../features/export/ExportDialog';
import {
  loadDocument,
  loadRawRecord,
  recoverDocument,
  writeDocument,
} from '../features/documents/storage/localDocuments';
import {
  backupBlob,
  downloadBlob,
  importBackup,
  rawRecordBackup,
} from '../features/export/portableBackup';
import { createTemplateDocument } from '../features/templates/templateCreation';
import { templateFile } from '../features/templates/boardTemplates';
import { DocumentError } from '../features/documents/domain/document';
import type { BoardFile } from '../features/documents/domain/document';
const boardId = () => {
  try {
    return location.hash.startsWith('#board/') ? decodeURIComponent(location.hash.slice(7)) : null;
  } catch {
    return null;
  }
};
export function YubuApp() {
  const [temporary, setTemporary] = useState<BoardFile | null>(null);
  const [pendingTemporary, setPendingTemporary] = useState<BoardFile | null>(null);
  const [id, setId] = useState(boardId);
  const [file, setFile] = useState<BoardFile | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [exporting, setExporting] = useState<{ file: BoardFile; selected: string[] } | null>(null);
  useEffect(() => {
    const change = () => setId(boardId());
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    let active = true;
    setFile(null);
    setError('');
    if (!id) return;
    setLoading(true);
    void loadDocument(id)
      .then((f) => {
        if (f.document.status !== 'active')
          throw new Error('This board is in Trash. Return to your library to restore it.');
        if (active) setFile(f);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, reload]);
  const open = (id: string) => {
    location.hash = `board/${id}`;
  };
  const home = () => {
    setTemporary(null);
    location.hash = '';
  };
  const backup = useCallback(async (file: BoardFile) => {
    downloadBlob(await backupBlob(file), `${file.document.name}.yubu.json`);
    recordDiagnostic('backup_exported');
  }, []);
  const rawBackup = async (id: string) => {
    downloadBlob(await rawRecordBackup(await loadRawRecord(id)), `yubu-${id}.recovery.json`);
  };
  const importFile = async (input: File) => {
    const parsed = await importBackup(input);
    try {
      const saved = await writeDocument(parsed, true);
      open(saved.document.id);
    } catch (e) {
      if (e instanceof DocumentError && (e.code === 'UNAVAILABLE' || e.code === 'QUOTA'))
        setPendingTemporary(parsed);
      else throw e;
    }
  };
  return (
    <>
      {temporary ? (
        <BoardEditor
          key={temporary.document.id}
          temporary
          file={temporary}
          onHome={home}
          onBackup={backup}
          onCreateTemplate={async (next) => {
            setTemporary(next);
          }}
          onDiagnostics={() => downloadBlob(diagnosticsBlob(), 'yubu-diagnostics.json')}
          onExport={(file, selected) => setExporting({ file, selected })}
        />
      ) : id ? (
        loading ? (
          <div className="loading-page">
            <span className="brand-symbol">y•</span>
            <p>Making room for your ideas…</p>
          </div>
        ) : error ? (
          <main className="recovery-page">
            <span className="brand-symbol">y•</span>
            <h1>Let’s get your ideas back.</h1>
            <p role="alert">{error}</p>
            <div>
              <button className="button secondary" onClick={home}>
                <ArrowLeft size={16} />
                Back to library
              </button>
              <button
                className="button primary"
                onClick={() =>
                  void recoverDocument(id)
                    .then((f) => open(f.document.id))
                    .catch((e) => setError(e.message))
                }
              >
                <RotateCcw size={16} />
                Recover a copy
              </button>
              <button className="button secondary" onClick={() => setReload((n) => n + 1)}>
                <RotateCcw size={16} />
                Try loading again
              </button>
              <button
                className="button secondary"
                onClick={() => void rawBackup(id).catch((e) => setError(e.message))}
              >
                <Download size={16} />
                Download raw record
              </button>
            </div>
            <p className="muted">
              Your original record is kept. You can also import a downloaded backup from your
              library.
            </p>
          </main>
        ) : file ? (
          <BoardEditor
            key={file.document.id}
            file={file}
            onHome={home}
            onBackup={backup}
            onCreateTemplate={async (next) => {
              const created = await createTemplateDocument(next);
              open(created.document.id);
            }}
            onDiagnostics={() => downloadBlob(diagnosticsBlob(), 'yubu-diagnostics.json')}
            onExport={(file, selected) => setExporting({ file, selected })}
          />
        ) : null
      ) : (
        <DocumentLibrary
          onOpen={open}
          onImport={importFile}
          onBackup={backup}
          onRaw={rawBackup}
          onTemporary={() => setPendingTemporary(templateFile('blank'))}
        />
      )}
      {pendingTemporary && (
        <Modal title="Work without local saving?" onClose={() => setPendingTemporary(null)}>
          <p>
            Local storage is unavailable or full. This session stays in memory only. Closing or
            reloading will lose its edits, so download a backup before you leave.
          </p>
          <div className="modal-actions">
            <button className="button secondary" onClick={() => setPendingTemporary(null)}>
              Cancel
            </button>
            <button
              className="button primary"
              onClick={() => {
                setTemporary(pendingTemporary);
                setPendingTemporary(null);
              }}
            >
              Open temporary session
            </button>
          </div>
        </Modal>
      )}
      {exporting && <ExportDialog {...exporting} onClose={() => setExporting(null)} />}
    </>
  );
}
