import { useEffect, useRef, useState } from 'react';
import {
  LayoutGrid,
  Clock3,
  Trash2,
  Search,
  Plus,
  ArrowUpRight,
  Upload,
  FolderOpen,
  MoreHorizontal,
  Copy,
  PenLine,
  RotateCcw,
  Download,
  HardDrive,
  ArrowRight,
  Shapes,
  Sparkles,
} from 'lucide-react';
import type { BoardFile } from './domain/document';
import { copyFile } from './domain/document';
import {
  deleteDocument,
  listDocuments,
  listDocumentIssues,
  writeDocument,
} from './storage/localDocuments';
import { templates, templateFile, type TemplateName } from '../templates/boardTemplates';
import { SceneArtwork } from '../editor/components/SceneArtwork';
import { sceneBounds } from '../editor/sceneCommands';
import { Modal } from '../../shared/ui/Modal';
type Props = {
  onOpen: (id: string) => void;
  onImport: (file: File) => Promise<void>;
  onBackup: (file: BoardFile) => Promise<void>;
  onRaw: (id: string) => Promise<void>;
  onTemporary: () => void;
};
export function DocumentLibrary({ onOpen, onImport, onBackup, onRaw, onTemporary }: Props) {
  const [files, setFiles] = useState<BoardFile[]>([]);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'all' | 'recent' | 'trash'>('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [issues, setIssues] = useState<{ id: string; name: string; reason: string }[]>([]);
  const [rename, setRename] = useState<BoardFile | null>(null);
  const [deleting, setDeleting] = useState<BoardFile | null>(null);
  const [chooser, setChooser] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const refresh = async () => {
    setFiles(await listDocuments());
    setIssues(await listDocumentIssues());
  };
  useEffect(() => {
    let active = true;
    void listDocumentIssues()
      .then((v) => {
        if (active) setIssues(v);
      })
      .catch(() => {});
    void listDocuments()
      .then((f) => {
        if (active) setFiles(f);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const onFocus = () =>
      void listDocuments()
        .then((f) => {
          if (active) setFiles(f);
        })
        .catch(() => {});
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
    };
  }, []);
  const action = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update your library.');
    } finally {
      setBusy(false);
    }
  };
  const create = (kind: TemplateName) =>
    void action(async () => {
      const file = await writeDocument(templateFile(kind), true);
      onOpen(file.document.id);
    });
  const shown = files
    .filter(
      (f) =>
        (view === 'trash' ? f.document.status === 'trashed' : f.document.status === 'active') &&
        f.document.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
    )
    .slice(0, view === 'recent' ? 12 : undefined);
  const activeCount = files.filter((f) => f.document.status === 'active').length;
  return (
    <main className="library-page">
      <aside className="library-sidebar">
        <a
          href="#"
          className="wordmark"
          aria-label="Yubu home"
          onClick={() => {
            setView('all');
            setQuery('');
          }}
        >
          <span className="brand-symbol">
            y<span>•</span>
          </span>
          yubu<span className="brand-dot">.</span>
        </a>
        <div className="workspace-switch">
          <span className="workspace-avatar">Y</span>
          <div>
            <strong>My workspace</strong>
            <small>Personal space</small>
          </div>
          <span className="local-badge">LOCAL</span>
        </div>
        <button
          className="button primary new-board"
          onClick={() => setChooser(true)}
          disabled={busy}
        >
          <Plus size={18} />
          Create new board
        </button>
        <nav aria-label="Workspace navigation">
          <button
            className={view === 'all' ? 'active' : ''}
            onClick={() => {
              setView('all');
              setQuery('');
            }}
          >
            <LayoutGrid size={18} />
            All boards<span>{activeCount}</span>
          </button>
          <button className={view === 'recent' ? 'active' : ''} onClick={() => setView('recent')}>
            <Clock3 size={18} />
            Recent
          </button>
          <button onClick={() => setChooser(true)}>
            <Shapes size={18} />
            Templates
            <ArrowUpRight size={14} />
          </button>
          <div className="nav-rule" />
          <button className={view === 'trash' ? 'active' : ''} onClick={() => setView('trash')}>
            <Trash2 size={18} />
            Trash
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="local-note">
            <HardDrive size={19} />
            <strong>Your ideas. Your space.</strong>
            <p>
              Boards save in this browser.
              <br />
              Download backups to keep them safe.
            </p>
            <button onClick={() => input.current?.click()}>
              <Upload size={14} />
              Import a backup
            </button>
          </div>
          <div className="profile">
            <span className="avatar">Y</span>
            <div>
              <strong>Your personal workspace</strong>
              <small>Made for a little clarity.</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="library-main">
        <header className="library-topbar">
          <div className="breadcrumb">
            Workspace <span>/</span>{' '}
            <strong>
              {view === 'trash' ? 'Trash' : view === 'recent' ? 'Recent' : 'All boards'}
            </strong>
          </div>
          <div className="topbar-right">
            <span className="private-chip">
              <span />
              Private & on your device
            </span>
            <span className="avatar">Y</span>
          </div>
        </header>
        <div className="library-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">A LITTLE ROOM TO THINK</p>
              <h1>
                {view === 'trash'
                  ? 'A second chance for your ideas.'
                  : view === 'recent'
                    ? 'Pick up where you left off.'
                    : 'Make space for your next idea.'}
              </h1>
              <p>
                {view === 'trash'
                  ? 'Restore a board, or make room for something new.'
                  : 'Sketch the possibilities. Connect the dots. Bring a little clarity to the big picture.'}
              </p>
            </div>
            <button
              className="button secondary import-button"
              onClick={() => input.current?.click()}
              disabled={busy}
            >
              <Upload size={16} />
              Import board
            </button>
          </div>
          {view !== 'trash' && (
            <>
              <div className="inspiration-banner">
                <div>
                  <span className="banner-pill">
                    <Sparkles size={12} /> FROM A SPARK TO A PLAN
                  </span>
                  <h2>
                    Big things start
                    <br />
                    with a blank canvas.
                  </h2>
                  <p>A place for messy thoughts and clear connections.</p>
                  <button onClick={() => create('blank')}>
                    Let’s make something <ArrowRight size={16} />
                  </button>
                </div>
                <div className="banner-art" aria-hidden="true">
                  <svg viewBox="0 0 420 230">
                    <path
                      d="M40 150 C120 150 90 80 170 80 S250 150 330 130"
                      fill="none"
                      stroke="#afa6d2"
                      strokeWidth="2"
                      strokeDasharray="5 5"
                    />
                    <rect
                      x="44"
                      y="58"
                      width="112"
                      height="86"
                      rx="7"
                      fill="#fff"
                      transform="rotate(-9 44 58)"
                    />
                    <text x="58" y="94" fill="#656380" fontSize="13" transform="rotate(-9 44 58)">
                      what if...
                    </text>
                    <rect
                      x="185"
                      y="93"
                      width="104"
                      height="88"
                      rx="3"
                      fill="#ffe4a0"
                      transform="rotate(9 185 93)"
                    />
                    <path d="M218 123 l12 10 23-27" stroke="#8e7947" strokeWidth="2" fill="none" />
                    <circle cx="336" cy="64" r="28" fill="#d9d2ef" />
                    <path d="M325 65h23m-11-11v23" stroke="#8473b4" strokeWidth="2" />
                    <path d="M119 173l13 34 7-15 16-5z" fill="#7874b7" />
                    <circle cx="313" cy="191" r="4" fill="#b7a5d6" />
                  </svg>
                </div>
              </div>
              <div className="section-heading template-heading">
                <h2>A starting point for every kind of thinking</h2>
                <button className="text-button" onClick={() => setChooser(true)}>
                  Explore templates <ArrowRight size={14} />
                </button>
              </div>
              <div className="template-grid">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    className="template-card"
                    onClick={() => create(t.id)}
                    disabled={busy}
                  >
                    <TemplatePreview kind={t.id} />
                    <div>
                      <strong>{t.name}</strong>
                      <span>{t.description}</span>
                    </div>
                    <ArrowUpRight className="template-arrow" size={17} />
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="board-section">
            <div className="boards-toolbar">
              <h2>
                {view === 'trash'
                  ? 'Trashed boards'
                  : view === 'recent'
                    ? 'Recently opened'
                    : 'Your boards'}
                <span>{shown.length}</span>
              </h2>
              <label className="search-field">
                <Search size={17} />
                <input
                  aria-label="Search boards"
                  placeholder="Search your boards"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button aria-label="Clear search" onClick={() => setQuery('')}>
                    ×
                  </button>
                )}
              </label>
            </div>
            {error && (
              <div className="library-error" role="alert">
                {error}
                <button onClick={() => void action(refresh)}>Retry</button>
                <button onClick={onTemporary}>Work without saving</button>
              </div>
            )}
            {issues.map((issue) => (
              <div key={issue.id} className="library-error" role="alert">
                <strong>{issue.name}</strong>: {issue.reason}{' '}
                <button onClick={() => onOpen(issue.id)}>Recover a copy</button>
                <button onClick={() => void action(() => onRaw(issue.id))}>
                  Download raw record
                </button>
              </div>
            ))}
            {loading ? (
              <p className="muted">Opening your workspace…</p>
            ) : shown.length ? (
              <div className="board-grid">
                {shown.map((file) => (
                  <article className="board-card" key={file.document.id}>
                    <button
                      className="board-preview"
                      aria-label={`Open ${file.document.name}`}
                      onClick={() => (view === 'trash' ? undefined : onOpen(file.document.id))}
                      disabled={view === 'trash'}
                    >
                      <BoardThumbnail file={file} />
                    </button>
                    <div className="board-meta">
                      <button
                        className="board-name"
                        onClick={() => (view === 'trash' ? undefined : onOpen(file.document.id))}
                        disabled={view === 'trash'}
                      >
                        {file.document.name}
                      </button>
                      <details
                        className="board-menu"
                        onClick={(event) => {
                          if (event.target instanceof Element && event.target.closest('button'))
                            event.currentTarget.open = false;
                        }}
                      >
                        <summary aria-label={`Actions for ${file.document.name}`}>
                          <MoreHorizontal size={19} />
                        </summary>
                        <div>
                          {view === 'trash' ? (
                            <>
                              <button
                                onClick={() =>
                                  void action(async () => {
                                    await writeDocument({
                                      ...file,
                                      document: {
                                        ...file.document,
                                        status: 'active',
                                        trashedAt: null,
                                      },
                                    });
                                  })
                                }
                              >
                                <RotateCcw size={14} />
                                Restore
                              </button>
                              <button className="danger" onClick={() => setDeleting(file)}>
                                <Trash2 size={14} />
                                Delete forever
                              </button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => setRename(file)}>
                                <PenLine size={14} />
                                Rename
                              </button>
                              <button
                                onClick={() =>
                                  void action(async () => {
                                    await writeDocument(copyFile(file), true);
                                  })
                                }
                              >
                                <Copy size={14} />
                                Duplicate
                              </button>
                              <button onClick={() => void action(() => onBackup(file))}>
                                <Download size={14} />
                                Download backup
                              </button>
                              <button
                                className="danger"
                                onClick={() =>
                                  void action(async () => {
                                    await writeDocument({
                                      ...file,
                                      document: {
                                        ...file.document,
                                        status: 'trashed',
                                        trashedAt: new Date().toISOString(),
                                      },
                                    });
                                  })
                                }
                              >
                                <Trash2 size={14} />
                                Move to Trash
                              </button>
                            </>
                          )}
                        </div>
                      </details>
                    </div>
                    <p className="board-date">
                      {view === 'trash' ? 'Moved to Trash' : 'Edited'}{' '}
                      {new Date(file.document.updatedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                      <span>Only you</span>
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="library-empty">
                <div>
                  <FolderOpen size={27} />
                </div>
                <h3>
                  {query
                    ? 'No boards found'
                    : view === 'trash'
                      ? 'Nothing in Trash'
                      : 'Your next great idea belongs here.'}
                </h3>
                <p>
                  {query
                    ? 'Try another name, or clear your search.'
                    : view === 'trash'
                      ? 'Boards you move to Trash will appear here.'
                      : 'Create your first board and make a little room to think.'}
                </p>
                {query ? (
                  <button className="button secondary" onClick={() => setQuery('')}>
                    Clear search
                  </button>
                ) : (
                  view !== 'trash' && (
                    <button className="button secondary" onClick={() => create('blank')}>
                      <Plus size={16} />
                      Create a board
                    </button>
                  )
                )}
              </div>
            )}
          </div>
          <footer className="library-footer">
            <span>THINK FREELY. MAKE CONNECTIONS.</span>
            <span>Made with room for you.</span>
          </footer>
        </div>
      </div>
      <input
        ref={input}
        hidden
        type="file"
        accept=".json,.yubu.json,application/json"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void action(() => onImport(file));
        }}
      />
      {chooser && (
        <Modal title="Make room for an idea" onClose={() => setChooser(false)}>
          <p className="muted">
            Start fresh or borrow a little structure. Everything is yours to change.
          </p>
          <div className="chooser-grid">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setChooser(false);
                  create(t.id);
                }}
              >
                <TemplatePreview kind={t.id} />
                <strong>{t.name}</strong>
                <span>{t.description}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {rename && (
        <Modal title="Rename board" onClose={() => setRename(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const value = data.get('name');
              if (typeof value === 'string')
                void action(async () => {
                  await writeDocument({
                    ...rename,
                    document: { ...rename.document, name: value.trim() },
                  });
                  setRename(null);
                });
            }}
          >
            <label>
              Board name
              <input
                autoFocus
                name="name"
                aria-label="New board name"
                defaultValue={rename.document.name}
                required
                maxLength={240}
              />
            </label>
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            <div className="modal-actions">
              <button type="button" className="button secondary" onClick={() => setRename(null)}>
                Cancel
              </button>
              <button className="button primary" disabled={busy}>
                Save name
              </button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title="Delete this board forever?" onClose={() => setDeleting(null)}>
          <p>
            “{deleting.document.name}” and its local recovery copies will be permanently deleted.
            This cannot be undone.
          </p>
          {error && (
            <p role="alert" className="error-text">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <button className="button secondary" onClick={() => setDeleting(null)}>
              Cancel
            </button>
            <button
              className="button danger-button"
              disabled={busy}
              onClick={() =>
                void action(async () => {
                  await deleteDocument(deleting.document.id, deleting.document.revision);
                  setDeleting(null);
                })
              }
            >
              Delete forever
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
function TemplatePreview({ kind }: { kind: TemplateName }) {
  return (
    <div className={`template-preview preview-${kind}`} aria-hidden="true">
      {kind === 'blank' ? (
        <div className="blank-plus">
          <Plus size={27} />
        </div>
      ) : kind === 'flowchart' ? (
        <svg viewBox="0 0 240 100">
          <path d="M48 50H193" stroke="#92b4aa" strokeWidth="1.5" />
          <rect x="20" y="34" width="48" height="30" rx="15" fill="white" stroke="#94b9ad" />
          <rect x="97" y="34" width="48" height="30" rx="4" fill="white" stroke="#94b9ad" />
          <path d="M195 26l29 24-29 24-29-24z" fill="white" stroke="#94b9ad" />
        </svg>
      ) : kind === 'brainstorm' ? (
        <svg viewBox="0 0 240 100">
          <rect x="49" y="25" width="48" height="48" fill="#f0cb71" transform="rotate(-9 49 25)" />
          <rect x="104" y="18" width="48" height="48" fill="#b7c5e7" transform="rotate(7 104 18)" />
          <rect
            x="155"
            y="37"
            width="48"
            height="48"
            fill="#e6b1b8"
            transform="rotate(-6 155 37)"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 240 100">
          <path d="M55 50h125" stroke="#bd9da8" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="35" y="29" width="54" height="40" rx="5" fill="white" stroke="#bca2ac" />
          <rect
            x="103"
            y="42"
            width="42"
            height="42"
            fill="#edd28a"
            transform="rotate(-8 103 42)"
          />
          <path d="M186 20l29 24-29 24-29-24z" fill="white" stroke="#bca2ac" />
        </svg>
      )}
    </div>
  );
}
function BoardThumbnail({ file }: { file: BoardFile }) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    const next = Object.fromEntries(file.assets.map((a) => [a.id, URL.createObjectURL(a.blob)]));
    setUrls(next);
    return () => Object.values(next).forEach(URL.revokeObjectURL);
  }, [file.assets]);
  if (file.document.scene.elements.length > 150)
    return (
      <div className="blank-board-preview">
        <Shapes size={28} />
        <small>
          {file.document.scene.elements.length.toLocaleString()} elements ·{' '}
          {file.document.scene.connectors.length.toLocaleString()} connections
        </small>
      </div>
    );
  const b = sceneBounds(file.document.scene, 40);
  return file.document.scene.elements.length ? (
    <svg aria-hidden="true" viewBox={`${b.x} ${b.y} ${b.width} ${b.height}`}>
      <SceneArtwork scene={file.document.scene} assetUrls={urls} />
    </svg>
  ) : (
    <div className="blank-board-preview">
      <span>
        y<span>•</span>
      </span>
      <small>A little space for a big idea.</small>
    </div>
  );
}
