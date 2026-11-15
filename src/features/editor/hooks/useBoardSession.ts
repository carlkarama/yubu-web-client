import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DocumentError,
  validateScene,
  validateFile,
  documentWithScene,
  nameSchema,
  type BoardFile,
  type Scene,
  type Asset,
} from '../../documents/domain/document';
import {
  loadDocument,
  writeDocument,
  loadOriginalDocument,
} from '../../documents/storage/localDocuments';
import { initialHistory, commitHistory, undoHistory, redoHistory } from '../sceneHistory';

type Draft = { scene: Scene; assets: Asset[]; name: string };
const same = (a: Draft, b: Draft) =>
  a.scene === b.scene && a.assets === b.assets && a.name === b.name;
export function useBoardSession(initial: BoardFile, temporary = false) {
  const [history, setHistory] = useState(() =>
    initialHistory({ scene: initial.document.scene, assets: initial.assets }),
  );
  const assets = history.present.assets;
  const [name, setName] = useState(initial.document.name);
  const [status, setStatus] = useState(
    temporary ? 'Temporary — export to keep changes' : 'Saved locally',
  );
  const [error, setError] = useState('');
  const [hasOriginal, setHasOriginal] = useState(false);
  useEffect(() => {
    let active = true;
    if (!temporary)
      void loadOriginalDocument(initial.document.id)
        .then(() => {
          if (active) setHasOriginal(true);
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [initial.document.id, temporary]);
  const [readOnly, setReadOnly] = useState(false);
  const [retry, setRetry] = useState(0);
  const saved = useRef<Draft>({
    scene: initial.document.scene,
    assets: initial.assets,
    name: initial.document.name,
  });
  const draft = useRef<Draft>(saved.current);
  draft.current = { scene: history.present.scene, assets, name };
  const metadata = useRef(initial.document);
  const busy = useRef<Promise<boolean> | null>(null);
  const alive = useRef(true);
  const locked = useRef(false);
  const channel = useRef<BroadcastChannel | null>(null);
  const reload = useCallback(
    async (onlyIfClean = false) => {
      if (busy.current) await busy.current;
      const file = await loadDocument(initial.document.id);
      if (onlyIfClean && (busy.current || !same(draft.current, saved.current)))
        throw new DocumentError(
          'CONFLICT',
          'Your edits arrived while another tab was saving. Download your changes, then reload.',
        );
      if (file.document.status !== 'active')
        throw new DocumentError('CONFLICT', 'This board is in Trash. Return Home to restore it.');
      if (metadata.current.schemaVersion === 1 && file.document.schemaVersion === 2)
        setHasOriginal(true);
      metadata.current = file.document;
      saved.current = { scene: file.document.scene, assets: file.assets, name: file.document.name };
      draft.current = saved.current;
      setHistory(initialHistory({ scene: file.document.scene, assets: file.assets }));
      setName(file.document.name);
      setError('');
      setReadOnly(false);
      locked.current = false;
      setStatus('Saved locally');
    },
    [initial.document.id],
  );
  const flush = useCallback(async (): Promise<boolean> => {
    if (temporary) {
      if (alive.current) setStatus('Temporary — export to keep changes');
      return false;
    }
    if (busy.current) return busy.current;
    if (locked.current) return false;
    const save = async () => {
      while (!same(draft.current, saved.current)) {
        const snapshot = draft.current;
        try {
          nameSchema.parse(snapshot.name);
          validateScene(snapshot.scene, snapshot.assets);
          if (alive.current) {
            setStatus('Saving…');
            setError('');
          }
          const slow = setTimeout(() => {
            if (alive.current) setStatus('Saving is taking longer…');
          }, 5000);
          let file: BoardFile;
          try {
            file = await writeDocument({
              document: {
                ...documentWithScene(metadata.current, snapshot.scene),
                name: snapshot.name,
              },
              assets: snapshot.assets,
            });
          } finally {
            clearTimeout(slow);
          }
          if (
            metadata.current.schemaVersion === 1 &&
            file.document.schemaVersion === 2 &&
            alive.current
          )
            setHasOriginal(true);
          metadata.current = file.document;
          saved.current = snapshot;
          channel.current?.postMessage({ id: file.document.id, revision: file.document.revision });
        } catch (e) {
          if (e instanceof DocumentError && (e.code === 'CONFLICT' || e.code === 'NOT_FOUND')) {
            locked.current = true;
            if (alive.current) setReadOnly(true);
          }
          if (alive.current) {
            setError(e instanceof Error ? e.message : 'Could not save. Download a backup.');
            setStatus('Changes not saved');
          }
          return false;
        }
      }
      if (alive.current) setStatus('Saved locally');
      return true;
    };
    const task = save();
    busy.current = task;
    try {
      return await task;
    } finally {
      busy.current = null;
    }
  }, [temporary]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (temporary || readOnly) return;
    if (same(draft.current, saved.current)) {
      if (!busy.current) setStatus('Saved locally');
      return;
    }
    setStatus('Unsaved changes');
    const timer = setTimeout(() => void flush(), 350);
    return () => clearTimeout(timer);
  }, [history.present.scene, assets, name, retry, readOnly, flush, temporary]);
  useEffect(() => {
    const before = (event: BeforeUnloadEvent) => {
      if (temporary || !same(draft.current, saved.current) || busy.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', before);
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('yubu-document-updates');
      channel.current = bc;
      bc.onmessage = (event: MessageEvent<unknown>) => {
        const value = event.data;
        if (
          !value ||
          typeof value !== 'object' ||
          !('id' in value) ||
          value.id !== initial.document.id ||
          !('revision' in value) ||
          typeof value.revision !== 'number' ||
          value.revision <= metadata.current.revision
        )
          return;
        if (busy.current || !same(draft.current, saved.current)) {
          locked.current = true;
          setReadOnly(true);
          setError('Another tab saved a newer version. Download your changes, then reload.');
          setStatus('Changes not saved');
        } else
          void reload(true).catch((e) => {
            locked.current = true;
            setReadOnly(true);
            setError(e instanceof Error ? e.message : 'Reload failed');
          });
      };
    }
    return () => {
      window.removeEventListener('beforeunload', before);
      bc?.close();
      channel.current = null;
    };
  }, [initial.document.id, reload, temporary]);
  const commit = useCallback((scene: Scene, group: string | null = null) => {
    if (locked.current) return false;
    try {
      const valid = validateScene(scene, draft.current.assets);
      setHistory((h) => commitHistory(h, { scene: valid, assets: h.present.assets }, group));
      setError('');
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid edit');
      return false;
    }
  }, []);
  const addImage = useCallback((asset: Asset, scene: Scene) => {
    if (locked.current) return;
    try {
      const next = [...draft.current.assets, asset];
      validateScene(scene, next);
      setHistory((h) => commitHistory(h, { scene, assets: next }));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add image');
    }
  }, []);
  const commitFile = (file: BoardFile) => {
    if (locked.current)
      throw new DocumentError('CONFLICT', 'This board is read-only. Reload before inserting.');
    const valid = validateFile(file.document, file.assets);
    setHistory((h) => commitHistory(h, { scene: valid.document.scene, assets: valid.assets }));
    setError('');
  };
  const rename = (value: string) => {
    const parsed = nameSchema.safeParse(value);
    if (!parsed.success) {
      setError('Use a board name of 1–120 characters.');
      return false;
    }
    setName(parsed.data);
    return true;
  };
  return {
    scene: history.present.scene,
    assets,
    name,
    status:
      !temporary && status === 'Saved locally' && !same(draft.current, saved.current)
        ? 'Unsaved changes'
        : status,
    error,
    readOnly,
    hasOriginal,
    originalFile: () => loadOriginalDocument(initial.document.id),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    commit,
    addImage,
    commitFile,
    rename,
    flush,
    reload,
    undo: () => {
      if (!locked.current) setHistory(undoHistory);
    },
    redo: () => {
      if (!locked.current) setHistory(redoHistory);
    },
    endTyping: () => setHistory((h) => ({ ...h, group: null })),
    retry: () => {
      setError('');
      setRetry((n) => n + 1);
    },
    setError,
    file: (): BoardFile => ({
      document: {
        ...documentWithScene(metadata.current, draft.current.scene),
        name: draft.current.name,
        scene: draft.current.scene,
        ...(!same(draft.current, saved.current)
          ? { revision: 0, updatedAt: new Date().toISOString() }
          : {}),
      },
      assets: draft.current.assets,
    }),
  };
}
